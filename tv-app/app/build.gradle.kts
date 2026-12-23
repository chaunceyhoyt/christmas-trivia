// Movie Time for Fire TV (amazon) and Google TV (google): a full-screen browser for the live game.
// The two builds differ only in the tag they add to the browser's user agent, which the website reads.
plugins {
    id("com.android.application")
}

// Release signing: the upload key stays with the owner. Set these four environment variables to sign
// (GitHub Actions gets them from the repository's secrets); without them release builds come out unsigned.
val keystore: String? = System.getenv("MT_KEYSTORE")

android {
    namespace = "com.movietimetriviatime.tv"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.movietimetriviatime.tv"
        minSdk = 25          // Fire OS 6 and newer, Android TV 7.1 and newer
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"
        resValue("string", "app_name", "Movie Time Trivia")
    }

    buildFeatures { buildConfig = true }

    flavorDimensions += "store"
    productFlavors {
        create("amazon") {
            dimension = "store"
            buildConfigField("String", "APP_TAG", "\"firetv\"")
            manifestPlaceholders["leanbackRequired"] = "false"
        }
        create("google") {
            dimension = "store"
            buildConfigField("String", "APP_TAG", "\"googletv\"")
            manifestPlaceholders["leanbackRequired"] = "true"
        }
    }

    signingConfigs {
        // A fixed key for test builds, so a new test build installs over the last one. Not used in the stores.
        getByName("debug") {
            storeFile = file("../debug.keystore")
            storePassword = "android"
            keyAlias = "androiddebugkey"
            keyPassword = "android"
        }
        if (keystore != null) {
            create("upload") {
                storeFile = file(keystore)
                storePassword = System.getenv("MT_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("MT_KEY_ALIAS")
                keyPassword = System.getenv("MT_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        getByName("debug") {
            applicationIdSuffix = ".test"
            versionNameSuffix = "-test"
            resValue("string", "app_name", "Movie Time (test)")
        }
        getByName("release") {
            isMinifyEnabled = false
            if (keystore != null) signingConfig = signingConfigs.getByName("upload")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
