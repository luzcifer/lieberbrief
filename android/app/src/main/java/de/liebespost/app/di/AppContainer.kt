package de.liebespost.app.di

import android.content.Context
import de.liebespost.app.data.local.DraftStorage
import de.liebespost.app.data.local.PersistentCookieJar
import de.liebespost.app.data.local.SessionPreferences
import de.liebespost.app.data.remote.ApiClientFactory
import de.liebespost.app.data.repository.DefaultLiebespostRepository
import de.liebespost.app.data.repository.LiebespostRepository

/**
 * Simple manual dependency container owned by [de.liebespost.app.LiebespostApp].
 */
class AppContainer(context: Context) {
    private val appContext = context.applicationContext

    val sessionPreferences: SessionPreferences by lazy { SessionPreferences(appContext) }
    val cookieJar: PersistentCookieJar by lazy { PersistentCookieJar(appContext) }
    val draftStorage: DraftStorage by lazy { DraftStorage(appContext) }
    val apiClientFactory: ApiClientFactory by lazy {
        ApiClientFactory(
            cookieJar = cookieJar,
            sessionPreferences = sessionPreferences,
        )
    }
    val repository: LiebespostRepository by lazy {
        DefaultLiebespostRepository(
            apiClientFactory = apiClientFactory,
            sessionPreferences = sessionPreferences,
            cookieJar = cookieJar,
            draftStorage = draftStorage,
        )
    }
}
