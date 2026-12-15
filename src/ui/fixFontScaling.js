import React from 'react';
import { Text, TextInput, StyleSheet, Platform } from 'react-native';

const FONT_SCALE = 1.10;
const MIN_BUMP = 1.5;

let isConfigured = false;

function injectFontScalingProps(props) {
  if (!props) return { allowFontScaling: false, maxFontSizeMultiplier: 1.0 };
  return {
    allowFontScaling: false,
    maxFontSizeMultiplier: 1.0,
    ...props,
  };
}

function isTargetTextComponent(type) {
  if (!type) return false;
  return (
    type === Text ||
    type === TextInput ||
    type.displayName === 'Text' ||
    type.displayName === 'TextInput' ||
    type.name === 'Text' ||
    type.name === 'TextInput' ||
    type.name === 'TextImpl'
  );
}

/**
 * Global Font Scaling & Layout Stabilization
 * Restores original comfortable font sizes across all platforms (iPhone & Android)
 * while insulating from device accessibility setting fluctuations.
 */
export function setupGlobalTextConfig() {
  if (isConfigured || Platform.OS !== 'android') return;
  isConfigured = true;

  // 1. Intercept React.createElement
  const originalCreateElement = React.createElement;
  React.createElement = function (type, props, ...children) {
    if (isTargetTextComponent(type)) {
      props = injectFontScalingProps(props);
    }
    return originalCreateElement.call(this, type, props, ...children);
  };

  // 2. Intercept react/jsx-runtime (Production JSX transform)
  try {
    const jsxRuntime = require('react/jsx-runtime');
    if (jsxRuntime && typeof jsxRuntime.jsx === 'function') {
      const origJsx = jsxRuntime.jsx;
      const origJsxs = jsxRuntime.jsxs;
      const patchJsx = (fn) => function (type, props, ...rest) {
        if (isTargetTextComponent(type)) {
          props = injectFontScalingProps(props);
        }
        return fn.call(this, type, props, ...rest);
      };
      jsxRuntime.jsx = patchJsx(origJsx);
      if (typeof origJsxs === 'function') {
        jsxRuntime.jsxs = patchJsx(origJsxs);
      }
    }
  } catch (_) {}

  // 3. Intercept react/jsx-dev-runtime (Development JSX transform)
  try {
    const jsxDevRuntime = require('react/jsx-dev-runtime');
    if (jsxDevRuntime && typeof jsxDevRuntime.jsxDEV === 'function') {
      const origJsxDev = jsxDevRuntime.jsxDEV;
      jsxDevRuntime.jsxDEV = function (type, props, ...rest) {
        if (isTargetTextComponent(type)) {
          props = injectFontScalingProps(props);
        }
        return origJsxDev.call(this, type, props, ...rest);
      };
    }
  } catch (_) {}

  // 4. DefaultProps fallback
  try {
    if (Text.defaultProps == null) Text.defaultProps = {};
    Text.defaultProps.allowFontScaling = false;
    Text.defaultProps.maxFontSizeMultiplier = 1.0;

    if (TextInput.defaultProps == null) TextInput.defaultProps = {};
    TextInput.defaultProps.allowFontScaling = false;
    TextInput.defaultProps.maxFontSizeMultiplier = 1.0;
  } catch (_) {}

  // 5. Restore original comfortable font scaling & line heights on all devices
  const originalCreate = StyleSheet.create;

  StyleSheet.create = function (styles) {
    if (!styles || typeof styles !== 'object') {
      return originalCreate(styles);
    }

    const scaledStyles = {};
    for (const key in styles) {
      if (!Object.prototype.hasOwnProperty.call(styles, key)) continue;
      const rule = styles[key];
      if (rule && typeof rule === 'object' && !Array.isArray(rule)) {
        let modifiedRule = rule;
        if (typeof rule.fontSize === 'number') {
          const originalFontSize = rule.fontSize;
          const calculatedFontSize = Math.max(
            originalFontSize + MIN_BUMP,
            Math.round(originalFontSize * FONT_SCALE * 2) / 2
          );
          modifiedRule = {
            ...modifiedRule,
            fontSize: calculatedFontSize,
            ...(Platform.OS === 'android' ? { includeFontPadding: false } : {}),
          };
          if (typeof rule.lineHeight === 'number') {
            const ratio = calculatedFontSize / originalFontSize;
            modifiedRule.lineHeight = Math.round(rule.lineHeight * ratio);
          }
        }
        scaledStyles[key] = modifiedRule;
      } else {
        scaledStyles[key] = rule;
      }
    }

    return originalCreate(scaledStyles);
  };
}

// Automatically configure on import
setupGlobalTextConfig();

export function lockGlobalFontScaling() {
  return { fontScale: 1.0 };
}
