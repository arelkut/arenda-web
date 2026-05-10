package com.arenda.app.api;

import android.content.Context;
import android.content.SharedPreferences;
import com.arenda.app.models.User;
import com.google.gson.Gson;

public class PreferencesManager {
    private static final String PREF_NAME = "ArendaPrefs";
    private static final String KEY_TOKEN = "access_token";
    private static final String KEY_USER = "user_data";
    
    private SharedPreferences preferences;
    private Gson gson;
    
    public PreferencesManager(Context context) {
        preferences = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        gson = new Gson();
    }
    
    public void saveToken(String token) {
        preferences.edit().putString(KEY_TOKEN, token).apply();
    }
    
    public String getToken() {
        return preferences.getString(KEY_TOKEN, null);
    }
    
    public void saveUser(User user) {
        String userJson = gson.toJson(user);
        preferences.edit().putString(KEY_USER, userJson).apply();
    }
    
    public User getUser() {
        String userJson = preferences.getString(KEY_USER, null);
        if (userJson != null) {
            return gson.fromJson(userJson, User.class);
        }
        return null;
    }
    
    public boolean isLoggedIn() {
        return getToken() != null && getUser() != null;
    }
    
    public void clear() {
        preferences.edit().clear().apply();
    }
    
    public String getAuthHeader() {
        String token = getToken();
        if (token != null) {
            return "Bearer " + token;
        }
        return null;
    }
}
