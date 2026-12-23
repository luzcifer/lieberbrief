package de.liebespost.app

import android.app.Application
import de.liebespost.app.di.AppContainer

class LiebespostApp : Application() {
    lateinit var container: AppContainer
        private set

    override fun onCreate() {
        super.onCreate()
        container = AppContainer(this)
    }
}
