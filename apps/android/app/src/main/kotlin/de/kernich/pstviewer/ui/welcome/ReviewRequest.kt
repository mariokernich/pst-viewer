package de.kernich.pstviewer.ui.welcome

import androidx.activity.compose.LocalActivity
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
import de.kernich.pstviewer.data.ReviewPrompt
import kotlin.time.Duration.Companion.seconds
import kotlinx.coroutines.delay

/** How long the start screen must be left alone before asking. */
private val CALM_PERIOD = 2.seconds

/** Asks for a rating when it is due and the start screen has been left alone for a moment. */
@Composable
fun ReviewRequest(prompt: ReviewPrompt, isIdle: Boolean) {
    val activity = LocalActivity.current ?: return
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    LaunchedEffect(prompt, isIdle, lifecycle) {
        if (!isIdle) return@LaunchedEffect
        lifecycle.repeatOnLifecycle(Lifecycle.State.RESUMED) {
            delay(CALM_PERIOD)
            if (prompt.isDue()) prompt.ask(activity)
        }
    }
}
