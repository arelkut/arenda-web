package com.arenda.app.activities;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import android.widget.LinearLayout;
import android.widget.Toast;
import com.arenda.app.R;
import com.arenda.app.adapters.ProductAdapter;
import com.arenda.app.api.ApiClient;
import com.arenda.app.api.PreferencesManager;
import com.arenda.app.models.Product;
import java.util.List;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class FavoritesFragment extends Fragment implements ProductAdapter.OnProductClickListener,
        ProductAdapter.OnFavoriteClickListener {
    
    private RecyclerView favoritesRecyclerView;
    private LinearLayout emptyStateLayout;
    private ProductAdapter adapter;
    private PreferencesManager preferencesManager;
    
    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, 
                            @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_favorites, container, false);
    }
    
    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);
        
        preferencesManager = new PreferencesManager(requireContext());
        
        initViews(view);
        setupRecyclerView();
        loadFavorites();
    }
    
    private void initViews(View view) {
        favoritesRecyclerView = view.findViewById(R.id.favoritesRecyclerView);
        emptyStateLayout = view.findViewById(R.id.emptyStateLayout);
    }
    
    private void setupRecyclerView() {
        adapter = new ProductAdapter(this, this);
        favoritesRecyclerView.setLayoutManager(new GridLayoutManager(getContext(), 2));
        favoritesRecyclerView.setAdapter(adapter);
    }
    
    private void loadFavorites() {
        String token = preferencesManager.getAuthHeader();
        ApiClient.getService().getFavorites(token).enqueue(new Callback<List<Product>>() {
            @Override
            public void onResponse(Call<List<Product>> call, Response<List<Product>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    List<Product> favorites = response.body();
                    adapter.setProducts(favorites);
                    
                    if (favorites.isEmpty()) {
                        emptyStateLayout.setVisibility(View.VISIBLE);
                        favoritesRecyclerView.setVisibility(View.GONE);
                    } else {
                        emptyStateLayout.setVisibility(View.GONE);
                        favoritesRecyclerView.setVisibility(View.VISIBLE);
                    }
                } else {
                    // Если API не имеет endpoint для избранного, показываем пустое состояние
                    emptyStateLayout.setVisibility(View.VISIBLE);
                    favoritesRecyclerView.setVisibility(View.GONE);
                }
            }
            
            @Override
            public void onFailure(Call<List<Product>> call, Throwable t) {
                // При ошибке сети показываем пустое состояние
                emptyStateLayout.setVisibility(View.VISIBLE);
                favoritesRecyclerView.setVisibility(View.GONE);
            }
        });
    }
    
    @Override
    public void onProductClick(Product product) {
        Toast.makeText(getContext(), "Товар: " + product.getTitle(), Toast.LENGTH_SHORT).show();
    }
    
    @Override
    public void onFavoriteClick(Product product, boolean isFavorite) {
        // TODO: Удалить из избранного через API
        Toast.makeText(getContext(), "Удалено из избранного", Toast.LENGTH_SHORT).show();
        loadFavorites(); // Перезагрузить список
    }
}
