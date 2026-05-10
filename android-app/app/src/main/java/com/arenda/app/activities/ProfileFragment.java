package com.arenda.app.activities;

import android.content.Intent;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import android.widget.Toast;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import com.arenda.app.R;
import com.arenda.app.api.PreferencesManager;
import com.arenda.app.models.User;
import com.google.android.material.button.MaterialButton;

public class ProfileFragment extends Fragment {
    
    private TextView nameTextView, roleTextView, emailTextView, phoneTextView;
    private MaterialButton settingsButton, logoutButton;
    private PreferencesManager preferencesManager;
    
    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, 
                            @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_profile, container, false);
    }
    
    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);
        
        preferencesManager = new PreferencesManager(requireContext());
        
        initViews(view);
        loadUserData();
        setupListeners();
    }
    
    private void initViews(View view) {
        nameTextView = view.findViewById(R.id.nameTextView);
        roleTextView = view.findViewById(R.id.roleTextView);
        emailTextView = view.findViewById(R.id.emailTextView);
        phoneTextView = view.findViewById(R.id.phoneTextView);
        settingsButton = view.findViewById(R.id.settingsButton);
        logoutButton = view.findViewById(R.id.logoutButton);
    }
    
    private void loadUserData() {
        User user = preferencesManager.getUser();
        if (user != null) {
            nameTextView.setText(user.getName() != null ? user.getName() : "Пользователь");
            roleTextView.setText(getRoleName(user.getRole()));
            emailTextView.setText(user.getEmail() != null ? user.getEmail() : "-");
            phoneTextView.setText(user.getPhone() != null ? user.getPhone() : "-");
        }
    }
    
    private String getRoleName(String role) {
        if (role == null) return "Клиент";
        switch (role.toLowerCase()) {
            case "client": return "Клиент";
            case "realtor": return "Риэлтор";
            case "admin": return "Администратор";
            default: return role;
        }
    }
    
    private void setupListeners() {
        settingsButton.setOnClickListener(v -> {
            Toast.makeText(getContext(), "Настройки будут добавлены позже", Toast.LENGTH_SHORT).show();
        });
        
        logoutButton.setOnClickListener(v -> {
            // Очистка данных и выход
            preferencesManager.clear();
            
            // Переход на экран входа
            Intent intent = new Intent(getActivity(), LoginActivity.class);
            intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            startActivity(intent);
            getActivity().finish();
        });
    }
}
