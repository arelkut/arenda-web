package com.arenda.app.activities;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import android.widget.LinearLayout;
import android.widget.Toast;
import com.arenda.app.R;
import com.arenda.app.api.ApiClient;
import com.arenda.app.api.PreferencesManager;
import com.arenda.app.models.Notification;
import java.util.List;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class NotificationsFragment extends Fragment {
    
    private RecyclerView notificationsRecyclerView;
    private LinearLayout emptyStateLayout;
    private PreferencesManager preferencesManager;
    
    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, 
                            @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_notifications, container, false);
    }
    
    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);
        
        preferencesManager = new PreferencesManager(requireContext());
        
        initViews(view);
        loadNotifications();
    }
    
    private void initViews(View view) {
        notificationsRecyclerView = view.findViewById(R.id.notificationsRecyclerView);
        emptyStateLayout = view.findViewById(R.id.emptyStateLayout);
        
        notificationsRecyclerView.setLayoutManager(new LinearLayoutManager(getContext()));
    }
    
    private void loadNotifications() {
        String token = preferencesManager.getAuthHeader();
        ApiClient.getService().getNotifications(token).enqueue(new Callback<List<Notification>>() {
            @Override
            public void onResponse(Call<List<Notification>> call, Response<List<Notification>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    List<Notification> notifications = response.body();
                    
                    if (notifications.isEmpty()) {
                        emptyStateLayout.setVisibility(View.VISIBLE);
                        notificationsRecyclerView.setVisibility(View.GONE);
                    } else {
                        emptyStateLayout.setVisibility(View.GONE);
                        notificationsRecyclerView.setVisibility(View.VISIBLE);
                        // TODO: Установить адаптер для уведомлений
                    }
                } else {
                    // Показываем заглушку, так как API может не иметь endpoint для уведомлений
                    emptyStateLayout.setVisibility(View.VISIBLE);
                    notificationsRecyclerView.setVisibility(View.GONE);
                }
            }
            
            @Override
            public void onFailure(Call<List<Notification>> call, Throwable t) {
                // Показываем заглушку при ошибке сети
                emptyStateLayout.setVisibility(View.VISIBLE);
                notificationsRecyclerView.setVisibility(View.GONE);
            }
        });
    }
}
