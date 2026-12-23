package de.liebespost.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import de.liebespost.app.ui.navigation.LiebespostNavRoot

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val repository = (application as LiebespostApp).container.repository
        setContent {
            LiebespostNavRoot(repository = repository)
        }
    }
}
