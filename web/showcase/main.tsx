import React from 'react';
import ReactDOM from 'react-dom/client';
import { I18nProvider } from 'react-aria-components';
import '../src/styles/index.css';
import './showcase.css';
import { MasonProvider } from '../src';
import { ShowcaseApp } from './ShowcaseApp';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MasonProvider>
      <I18nProvider locale="zh-CN">
        <ShowcaseApp />
      </I18nProvider>
    </MasonProvider>
  </React.StrictMode>,
);
