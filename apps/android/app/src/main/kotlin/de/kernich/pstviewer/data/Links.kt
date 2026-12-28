package de.kernich.pstviewer.data

import android.content.Context
import android.content.Intent
import androidx.core.net.toUri
import de.kernich.pstviewer.BuildConfig

/** Pages of the project, opened in the browser or in Google Play. */
object Links {
    const val SOURCE_CODE = "https://github.com/mariokernich/pst-viewer"
    const val REPORT_PROBLEM = "https://github.com/mariokernich/pst-viewer/issues"

    /** The store page, also for debug builds and installs from elsewhere. */
    const val STORE = "https://play.google.com/store/apps/details?id=${BuildConfig.APPLICATION_ID}"

    fun website(context: Context): String {
        val language = if (context.resources.configuration.locales[0].language == "de") "de" else "en"
        return "https://mariokernich.github.io/pst-viewer/$language/docs/"
    }

    fun view(url: String): Intent = Intent(Intent.ACTION_VIEW, url.toUri())
}
