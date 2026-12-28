package de.kernich.pstviewer.data

import android.app.Activity
import android.content.Context
import androidx.core.content.edit
import com.google.android.play.core.review.ReviewManagerFactory
import de.kernich.pstviewer.BuildConfig
import java.util.concurrent.TimeUnit

/** What the app remembers to decide when to ask for a rating; stays on the device. */
data class ReviewState(val firstUse: Long, val openedArchives: Int, val askedVersion: String?) {
    /**
     * Only after the app has proven itself (several archives opened over a few
     * days) and at most once per version. The same rule as in the iOS app.
     */
    fun isDue(now: Long, version: String): Boolean =
        now - firstUse >= TimeUnit.DAYS.toMillis(REQUIRED_DAYS) && openedArchives >= REQUIRED_ARCHIVES && askedVersion != version

    companion object {
        const val REQUIRED_ARCHIVES = 3
        const val REQUIRED_DAYS = 3L
    }
}

/**
 * Asks for a Google Play rating with the in-app review dialog. Google Play
 * decides whether the dialog appears (quota) and does not tell the app; it is
 * never shown for installs from elsewhere (e.g. the APK from GitHub).
 */
class ReviewPrompt(context: Context) {
    private val preferences = context.getSharedPreferences("review", Context.MODE_PRIVATE)
    private val manager = ReviewManagerFactory.create(context)

    fun archiveOpened() = preferences.edit { putInt(KEY_OPENED, preferences.getInt(KEY_OPENED, 0) + 1) }

    /** Whether to ask now. Records the first use on the first call. */
    fun isDue(now: Long = System.currentTimeMillis()): Boolean {
        if (!preferences.contains(KEY_FIRST_USE)) preferences.edit { putLong(KEY_FIRST_USE, now) }
        val state = ReviewState(
            firstUse = preferences.getLong(KEY_FIRST_USE, now),
            openedArchives = preferences.getInt(KEY_OPENED, 0),
            askedVersion = preferences.getString(KEY_ASKED_VERSION, null),
        )
        return state.isDue(now, BuildConfig.VERSION_NAME)
    }

    /** Shows the dialog; errors (no Google Play, offline) are not the user's concern and are ignored. */
    fun ask(activity: Activity) {
        preferences.edit { putString(KEY_ASKED_VERSION, BuildConfig.VERSION_NAME) }
        manager.requestReviewFlow().addOnCompleteListener { request ->
            if (request.isSuccessful && !activity.isFinishing && !activity.isDestroyed) manager.launchReviewFlow(activity, request.result)
        }
    }

    private companion object {
        const val KEY_FIRST_USE = "first_use"
        const val KEY_OPENED = "opened_archives"
        const val KEY_ASKED_VERSION = "asked_version"
    }
}
