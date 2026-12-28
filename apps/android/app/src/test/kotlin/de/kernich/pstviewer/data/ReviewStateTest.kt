package de.kernich.pstviewer.data

import java.util.concurrent.TimeUnit
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ReviewStateTest {
    private val start = 1_800_000_000_000L
    private val due = ReviewState(firstUse = start, openedArchives = ReviewState.REQUIRED_ARCHIVES, askedVersion = null)

    private fun day(days: Long) = start + TimeUnit.DAYS.toMillis(days)

    @Test
    fun asksAfterSeveralArchivesAndDays() {
        assertTrue(due.isDue(day(3), "1.1.0"))
        assertFalse("too early", due.isDue(day(3) - 1, "1.1.0"))
        assertFalse("too few archives", due.copy(openedArchives = ReviewState.REQUIRED_ARCHIVES - 1).isDue(day(30), "1.1.0"))
    }

    @Test
    fun asksOncePerVersion() {
        val asked = due.copy(askedVersion = "1.1.0")
        assertFalse(asked.isDue(day(30), "1.1.0"))
        assertTrue(asked.isDue(day(30), "1.2.0"))
    }
}
