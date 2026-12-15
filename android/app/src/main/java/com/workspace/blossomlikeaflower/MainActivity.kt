package com.workspace.blossomlikeaflower

import android.os.Build
import android.os.Bundle

import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

import expo.modules.ReactActivityDelegateWrapper

import android.content.Context
import android.content.res.Configuration
import android.content.res.Resources
import android.util.DisplayMetrics
import com.facebook.react.uimanager.DisplayMetricsHolder

class MainActivity : ReactActivity() {
  override fun applyOverrideConfiguration(overrideConfiguration: Configuration?) {
    if (overrideConfiguration != null) {
      overrideConfiguration.fontScale = 1.0f
    }
    super.applyOverrideConfiguration(overrideConfiguration)
  }

  override fun attachBaseContext(newBase: Context) {
    val configuration = Configuration(newBase.resources.configuration)
    configuration.fontScale = 1.0f
    val displayMetrics = newBase.resources.displayMetrics
    displayMetrics.scaledDensity = displayMetrics.density
    val context = newBase.createConfigurationContext(configuration)
    super.attachBaseContext(context)
  }

  override fun getResources(): Resources {
    val res = super.getResources()
    val config = res.configuration
    val metrics = res.displayMetrics
    if (config.fontScale != 1.0f || metrics.scaledDensity != metrics.density) {
      val newConfig = Configuration(config)
      newConfig.fontScale = 1.0f
      val newMetrics = DisplayMetrics()
      newMetrics.setTo(metrics)
      newMetrics.scaledDensity = newMetrics.density
      @Suppress("DEPRECATION")
      res.updateConfiguration(newConfig, newMetrics)
    }
    return res
  }

  private fun enforceFontScale() {
    try {
      val res = resources
      val config = res.configuration
      val metrics = res.displayMetrics
      if (config.fontScale != 1.0f || metrics.scaledDensity != metrics.density) {
        val newConfig = Configuration(config)
        newConfig.fontScale = 1.0f
        val newMetrics = DisplayMetrics()
        newMetrics.setTo(metrics)
        newMetrics.scaledDensity = newMetrics.density
        @Suppress("DEPRECATION")
        res.updateConfiguration(newConfig, newMetrics)
      }

      DisplayMetricsHolder.initDisplayMetrics(this)
      val screenMetrics = DisplayMetricsHolder.getScreenDisplayMetrics()
      if (screenMetrics.scaledDensity != screenMetrics.density) {
        screenMetrics.scaledDensity = screenMetrics.density
        DisplayMetricsHolder.setScreenDisplayMetrics(screenMetrics)
      }
      val winMetrics = DisplayMetricsHolder.getWindowDisplayMetrics()
      if (winMetrics.scaledDensity != winMetrics.density) {
        winMetrics.scaledDensity = winMetrics.density
        DisplayMetricsHolder.setWindowDisplayMetrics(winMetrics)
      }
    } catch (_: Exception) {}
  }

  override fun onConfigurationChanged(newConfig: Configuration) {
    newConfig.fontScale = 1.0f
    super.onConfigurationChanged(newConfig)
    enforceFontScale()
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    // Set the theme to AppTheme BEFORE onCreate to support
    // coloring the background, status bar, and navigation bar.
    // This is required for expo-splash-screen.
    setTheme(R.style.AppTheme)
    enforceFontScale()
    super.onCreate(null)
    enforceFontScale()
  }

  override fun onResume() {
    super.onResume()
    enforceFontScale()
  }

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "main"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate {
    return ReactActivityDelegateWrapper(
          this,
          BuildConfig.IS_NEW_ARCHITECTURE_ENABLED,
          object : DefaultReactActivityDelegate(
              this,
              mainComponentName,
              fabricEnabled
          ){})
  }

  /**
    * Align the back button behavior with Android S
    * where moving root activities to background instead of finishing activities.
    * @see <a href="https://developer.android.com/reference/android/app/Activity#onBackPressed()">onBackPressed</a>
    */
  override fun invokeDefaultOnBackPressed() {
      if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.R) {
          if (!moveTaskToBack(false)) {
              // For non-root activities, use the default implementation to finish them.
              super.invokeDefaultOnBackPressed()
          }
          return
      }

      // Use the default back button implementation on Android S
      // because it's doing more than [Activity.moveTaskToBack] in fact.
      super.invokeDefaultOnBackPressed()
  }
}
