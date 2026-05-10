package com.arenda.app.api;

import com.arenda.app.models.*;
import java.util.List;
import retrofit2.Call;
import retrofit2.http.*;

public interface ApiService {
    
    // Авторизация
    @POST("api/auth/login")
    Call<AuthResponse> login(@Body LoginRequest request);
    
    // Регистрация
    @POST("api/auth/register")
    Call<AuthResponse> register(@Body RegisterRequest request);
    
    // Получение текущего пользователя
    @GET("api/auth/me")
    Call<User> getCurrentUser(@Header("Authorization") String token);
    
    // Получение списка товаров (каталог)
    @GET("api/products")
    Call<List<Product>> getProducts(
        @Header("Authorization") String token,
        @Query("search") String search,
        @Query("category_id") Integer categoryId,
        @Query("page") int page,
        @Query("limit") int limit
    );
    
    // Получение товара по ID
    @GET("api/products/{id}")
    Call<Product> getProductById(
        @Header("Authorization") String token,
        @Path("id") int productId
    );
    
    // Избранные товары - получить список
    @GET("api/favorites")
    Call<List<Product>> getFavorites(@Header("Authorization") String token);
    
    // Добавить в избранное
    @POST("api/favorites/{id}")
    Call<Void> addToFavorites(
        @Header("Authorization") String token,
        @Path("id") int productId
    );
    
    // Удалить из избранного
    @DELETE("api/favorites/{id}")
    Call<Void> removeFromFavorites(
        @Header("Authorization") String token,
        @Path("id") int productId
    );
    
    // Уведомления
    @GET("api/notifications")
    Call<List<Notification>> getNotifications(@Header("Authorization") String token);
    
    // Отметить уведомление как прочитанное
    @PUT("api/notifications/{id}/read")
    Call<Void> markNotificationAsRead(
        @Header("Authorization") String token,
        @Path("id") int notificationId
    );
}
