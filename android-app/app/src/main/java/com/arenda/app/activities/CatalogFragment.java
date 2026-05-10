package com.arenda.app.activities;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageButton;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.Toast;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import com.arenda.app.R;
import com.arenda.app.adapters.ProductAdapter;
import com.arenda.app.api.ApiClient;
import com.arenda.app.api.PreferencesManager;
import com.arenda.app.models.Product;
import com.google.android.material.textfield.TextInputEditText;
import java.util.List;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class CatalogFragment extends Fragment implements ProductAdapter.OnProductClickListener, 
        ProductAdapter.OnFavoriteClickListener {
    
    private RecyclerView productsRecyclerView;
    private TextInputEditText searchEditText;
    private ImageButton filterButton;
    private LinearLayout emptyStateLayout;
    private ProgressBar progressBar;
    
    private ProductAdapter adapter;
    private PreferencesManager preferencesManager;
    
    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, 
                            @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_catalog, container, false);
    }
    
    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);
        
        preferencesManager = new PreferencesManager(requireContext());
        
        initViews(view);
        setupRecyclerView();
        setupListeners();
        loadProducts("");
    }
    
    private void initViews(View view) {
        productsRecyclerView = view.findViewById(R.id.productsRecyclerView);
        searchEditText = view.findViewById(R.id.searchEditText);
        filterButton = view.findViewById(R.id.filterButton);
        emptyStateLayout = view.findViewById(R.id.emptyStateLayout);
        progressBar = view.findViewById(R.id.progressBar);
    }
    
    private void setupRecyclerView() {
        adapter = new ProductAdapter(this, this);
        productsRecyclerView.setLayoutManager(new GridLayoutManager(getContext(), 2));
        productsRecyclerView.setAdapter(adapter);
    }
    
    private void setupListeners() {
        filterButton.setOnClickListener(v -> {
            Toast.makeText(getContext(), "Фильтры будут добавлены позже", Toast.LENGTH_SHORT).show();
        });
        
        // Поиск с задержкой (можно добавить Debounce)
        searchEditText.addTextChangedListener(new android.text.TextWatcher() {
            private android.os.Handler handler = new android.os.Handler();
            private Runnable runnable;
            
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            
            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                if (runnable != null) {
                    handler.removeCallbacks(runnable);
                }
            }
            
            @Override
            public void afterTextChanged(android.text.Editable s) {
                runnable = () -> loadProducts(s.toString());
                handler.postDelayed(runnable, 500);
            }
        });
    }
    
    private void loadProducts(String searchQuery) {
        showLoading(true);
        
        String token = preferencesManager.getAuthHeader();
        ApiClient.getService().getProducts(token, searchQuery, null, 1, 20)
            .enqueue(new Callback<List<Product>>() {
                @Override
                public void onResponse(Call<List<Product>> call, Response<List<Product>> response) {
                    showLoading(false);
                    
                    if (response.isSuccessful() && response.body() != null) {
                        List<Product> products = response.body();
                        adapter.setProducts(products);
                        
                        if (products.isEmpty()) {
                            emptyStateLayout.setVisibility(View.VISIBLE);
                            productsRecyclerView.setVisibility(View.GONE);
                        } else {
                            emptyStateLayout.setVisibility(View.GONE);
                            productsRecyclerView.setVisibility(View.VISIBLE);
                        }
                    } else {
                        Toast.makeText(getContext(), "Ошибка загрузки товаров", Toast.LENGTH_SHORT).show();
                    }
                }
                
                @Override
                public void onFailure(Call<List<Product>> call, Throwable t) {
                    showLoading(false);
                    Toast.makeText(getContext(), "Ошибка сети: " + t.getMessage(), Toast.LENGTH_LONG).show();
                }
            });
    }
    
    private void showLoading(boolean isLoading) {
        if (isLoading) {
            progressBar.setVisibility(View.VISIBLE);
            productsRecyclerView.setVisibility(View.GONE);
            emptyStateLayout.setVisibility(View.GONE);
        } else {
            progressBar.setVisibility(View.GONE);
        }
    }
    
    @Override
    public void onProductClick(Product product) {
        // TODO: Открыть детальную информацию о товаре
        Toast.makeText(getContext(), "Товар: " + product.getTitle(), Toast.LENGTH_SHORT).show();
    }
    
    @Override
    public void onFavoriteClick(Product product, boolean isFavorite) {
        // TODO: Добавить/удалить из избранного через API
        Toast.makeText(getContext(), 
            isFavorite ? "Удалено из избранного" : "Добавлено в избранное", 
            Toast.LENGTH_SHORT).show();
    }
}
