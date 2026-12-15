#include <metal_stdlib>
#include <SwiftUI/SwiftUI_Metal.h>

using namespace metal;

namespace {

inline float masonHash21(float2 p) {
  p = fract(p * float2(234.34f, 435.345f));
  p += dot(p, p + 34.23f);
  return fract(p.x * p.y);
}

inline float masonNoise(float2 p) {
  float2 i = floor(p);
  float2 f = fract(p);
  float2 u = f * f * (3.0f - 2.0f * f);
  float a = masonHash21(i);
  float b = masonHash21(i + float2(1.0f, 0.0f));
  float c = masonHash21(i + float2(0.0f, 1.0f));
  float d = masonHash21(i + float2(1.0f, 1.0f));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

inline float masonFbm(float2 p) {
  float v = 0.0f;
  float a = 0.5f;
  const float2x2 rot = float2x2(float2(0.80f, -0.60f), float2(0.60f, 0.80f));
  for (int i = 0; i < 4; ++i) {
    v += a * masonNoise(p);
    p = rot * p * 2.02f + float2(11.3f, 7.1f);
    a *= 0.5f;
  }
  return v;
}

inline float masonHonedHeight(float2 px, float2 seedOffset) {
  float2 sp = px + seedOffset * 11.0f;
  float broad = masonFbm(sp * 0.0028f);
  float toothA = masonNoise(sp * 0.34f);
  float toothB = masonNoise(sp * 0.82f + float2(19.4f, 7.2f));
  return broad * 0.28f + toothA * 0.42f + toothB * 0.30f;
}

inline float masonGGX(float NdotH, float roughness) {
  float a = max(0.18f, roughness * roughness);
  float a2 = a * a;
  float denom = NdotH * NdotH * (a2 - 1.0f) + 1.0f;
  return a2 / (3.14159265f * denom * denom + 0.0001f);
}

} // namespace

/// SwiftUI Stitchable Metal Shader for Mason UI's Honed Architectural Stone
/// (Volcanic Basalt & Gallery Limestone). Runs natively at 120Hz via `.colorEffect(...)`.
[[stitchable]] half4 masonStoneSurface(
  float2 position,
  half4 inputColor,
  float2 size,
  float2 lightUV,
  float isLight,
  float grain,
  float mottle,
  float roughness,
  float toothStrength,
  float patinaStrength,
  float micaStrength,
  float2 seedOffset,
  float4 topColor,
  float4 midColor,
  float4 baseColor,
  float4 specColor
) {
  float2 safeSize = max(size, float2(1.0f));
  float2 uv = position / safeSize;
  float2 sp = position + seedOffset * 11.0f;

  // Finite-difference honed stone micro-normal
  float hC = masonHonedHeight(position, seedOffset);
  float hX = masonHonedHeight(position + float2(1.0f, 0.0f), seedOffset);
  float hY = masonHonedHeight(position + float2(0.0f, 1.0f), seedOffset);
  float bumpScale = (0.18f + grain * 0.42f) * toothStrength;
  float3 N = normalize(float3((hC - hX) * bumpScale, (hC - hY) * bumpScale, 1.0f));

  // Warped quarry patina & fine mineral grain
  float2 pm = sp * 0.0024f;
  float2 warp = float2(masonFbm(pm + float2(2.1f, 4.3f)), masonFbm(pm + float2(6.7f, 1.9f)));
  float patina = masonFbm(pm * 1.18f + warp * 0.95f);
  float patinaShift = (patina - 0.5f) * (0.045f + mottle * 0.05f) * patinaStrength;
  float toneShift = mix(patinaShift, patinaShift * 0.65f, isLight);
  float microGrain = masonHash21(floor(sp * 0.95f)) - 0.5f;
  float grainAmp = mix(0.014f, 0.010f, isLight) * (0.55f + grain * 0.85f);
  float toneDelta = toneShift + microGrain * grainAmp;

  // Architectural vertical stone albedo gradation
  float topBlend = smoothstep(0.56f, 0.0f, uv.y);
  float botBlend = smoothstep(0.45f, 1.0f, uv.y);
  float3 albedo = mix(midColor.rgb, topColor.rgb, topBlend);
  albedo = mix(albedo, baseColor.rgb, botBlend * 0.82f) + toneDelta;

  // Analytical GGX satin relighting + overhead softbox
  float2 aspect = float2(safeSize.x / safeSize.y, 1.0f);
  float3 pos3 = float3(uv * aspect, 0.0f);
  float3 lightPos = float3(lightUV * aspect, 0.52f);
  float3 L = normalize(lightPos - pos3);
  float dist = length(lightPos - pos3);
  float atten = 1.0f / (1.0f + dist * dist * 0.48f);

  float3 Ltop = normalize(float3(0.0f, -0.38f, 0.92f));
  float3 V = float3(0.0f, 0.0f, 1.0f);
  float3 H = normalize(L + V);
  float3 Htop = normalize(Ltop + V);

  float NdotL = max(dot(N, L), 0.0f);
  float NdotLtop = max(dot(N, Ltop), 0.0f);
  float NdotH = max(dot(N, H), 0.0f);
  float NdotHtop = max(dot(N, Htop), 0.0f);

  float f0 = mix(0.045f, 0.025f, isLight);
  float fresnel = f0 + (1.0f - f0) * pow(1.0f - max(dot(H, V), 0.0f), 5.0f);
  float specKey = masonGGX(NdotH, roughness) * fresnel * NdotL * atten;
  float specTop = masonGGX(NdotHtop, min(0.92f, roughness + 0.14f)) * f0 * NdotLtop;

  // Subtle crystalline mica sparkle on basalt / ceramic quartz
  float2 micaCell = floor(position * 0.75f);
  float micaBit = step(0.978f, masonHash21(micaCell + 23.1f + seedOffset.x));
  float3 micaN = normalize(float3(
    (masonHash21(micaCell + 3.7f) - 0.5f) * 0.7f,
    (masonHash21(micaCell + 8.9f) - 0.5f) * 0.7f,
    1.0f
  ));
  float micaGlint = micaBit * pow(max(dot(micaN, H), 0.0f), 52.0f) * atten * micaStrength;

  float ao = mix(0.93f + 0.07f * hC, 0.96f + 0.04f * hC, isLight);
  float3 diffuse = albedo * ao * mix(
    0.84f + NdotLtop * 0.14f + NdotL * atten * 0.18f,
    0.91f + NdotLtop * 0.07f + NdotL * atten * 0.08f,
    isLight
  );
  float3 specular = specColor.rgb * (specKey * 0.24f + specTop * 0.18f + micaGlint * 0.32f);
  float3 color = diffuse + specular;

  float2 centered = uv - 0.5f;
  float vigStrength = mix(0.14f, 0.055f, isLight);
  color *= 1.0f - dot(centered, centered) * vigStrength;

  return half4(half3(clamp(color, 0.0f, 1.0f)), inputColor.a);
}
