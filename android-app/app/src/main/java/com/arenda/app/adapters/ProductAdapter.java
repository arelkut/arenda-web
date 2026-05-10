package com.arenda.app.adapters;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageButton;
import android.widget.ImageView;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import com.arenda.app.R;
import com.arenda.app.models.Product;
import com.bumptech.glide.Glide;
import java.util.ArrayList;
import java.util.List;

public class ProductAdapter extends RecyclerView.Adapter<ProductAdapter.ProductViewHolder> {
    
    private List<Product> products = new ArrayList<>();
    private OnProductClickListener listener;
    private OnFavoriteClickListener favoriteListener;
    
    public interface OnProductClickListener {
        void onProductClick(Product product);
    }
    
    public interface OnFavoriteClickListener {
        void onFavoriteClick(Product product, boolean isFavorite);
    }
    
    public ProductAdapter(OnProductClickListener listener, OnFavoriteClickListener favoriteListener) {
        this.listener = listener;
        this.favoriteListener = favoriteListener;
    }
    
    public void setProducts(List<Product> products) {
        this.products = products != null ? products : new ArrayList<>();
        notifyDataSetChanged();
    }
    
    @NonNull
    @Override
    public ProductViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
            .inflate(R.layout.item_product, parent, false);
        return new ProductViewHolder(view);
    }
    
    @Override
    public void onBindViewHolder(@NonNull ProductViewHolder holder, int position) {
        Product product = products.get(position);
        holder.bind(product);
    }
    
    @Override
    public int getItemCount() {
        return products.size();
    }
    
    class ProductViewHolder extends RecyclerView.ViewHolder {
        private ImageView productImageView;
        private TextView productTitleTextView;
        private TextView productPriceTextView;
        private TextView productDescriptionTextView;
        private ImageButton favoriteButton;
        
        public ProductViewHolder(@NonNull View itemView) {
            super(itemView);
            productImageView = itemView.findViewById(R.id.productImageView);
            productTitleTextView = itemView.findViewById(R.id.productTitleTextView);
            productPriceTextView = itemView.findViewById(R.id.productPriceTextView);
            productDescriptionTextView = itemView.findViewById(R.id.productDescriptionTextView);
            favoriteButton = itemView.findViewById(R.id.favoriteButton);
        }
        
        public void bind(Product product) {
            // Загрузка изображения
            if (product.getImages() != null && !product.getImages().isEmpty()) {
                String imageUrl = product.getImages().get(0);
                Glide.with(itemView.getContext())
                    .load(imageUrl)
                    .placeholder(android.R.drawable.ic_menu_gallery)
                    .error(android.R.drawable.ic_menu_report_image)
                    .into(productImageView);
            } else {
                productImageView.setImageResource(android.R.drawable.ic_menu_gallery);
            }
            
            // Установка данных
            productTitleTextView.setText(product.getTitle());
            productPriceTextView.setText(String.format("%.2f %s", product.getPrice(), 
                product.getCurrency() != null ? product.getCurrency() : "₽"));
            productDescriptionTextView.setText(product.getDescription());
            
            // Обработчики кликов
            itemView.setOnClickListener(v -> {
                if (listener != null) {
                    listener.onProductClick(product);
                }
            });
            
            favoriteButton.setOnClickListener(v -> {
                if (favoriteListener != null) {
                    // Пока просто переключаем состояние (в реальности нужно делать запрос к API)
                    favoriteListener.onFavoriteClick(product, false);
                }
            });
        }
    }
}
