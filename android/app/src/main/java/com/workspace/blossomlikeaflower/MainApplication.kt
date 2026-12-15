package com.workspace.blossomlikeaflower

import android.app.Application
import android.content.res.Configuration
import android.util.DisplayMetrics

import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.ReactPackage
import com.facebook.react.ReactHost
import com.facebook.react.common.ReleaseLevel
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint

import expo.modules.ApplicationLifecycleDispatcher
import expo.modules.ExpoReactHostFactory

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    ExpoReactHostFactory.getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          // Packages that cannot be autolinked yet can be added manually here, for example:
          // add(MyReactNativePackage())
        }
    )
  }

  private fun enforceFontScale() {
    try {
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
    } catch (_: Exception) {}
  }

  override fun onCreate() {
    super.onCreate()
    enforceFontScale()
    DefaultNewArchitectureEntryPoint.releaseLevel = try {
      ReleaseLevel.valueOf(BuildConfig.REACT_NATIVE_RELEASE_LEVEL.uppercase())
    } catch (e: IllegalArgumentException) {
      ReleaseLevel.STABLE
    }
    loadReactNative(this)
    ApplicationLifecycleDispatcher.onApplicationCreate(this)
    enforceFontScale()
  }

  override fun attachBaseContext(base: android.content.Context) {
    val configuration = Configuration(base.resources.configuration)
    configuration.fontScale = 1.0f
    val displayMetrics = base.resources.displayMetrics
    displayMetrics.scaledDensity = displayMetrics.density
    val context = base.createConfigurationContext(configuration)
    super.attachBaseContext(context)
  }

  override fun getResources(): android.content.res.Resources {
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

  override fun onConfigurationChanged(newConfig: Configuration) {
    newConfig.fontScale = 1.0f
    super.onConfigurationChanged(newConfig)
    enforceFontScale()
    ApplicationLifecycleDispatcher.onConfigurationChanged(this, newConfig)
  }
}
