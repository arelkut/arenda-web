using ArendaDesktop.Models;
using ArendaDesktop.Services;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Imaging;

namespace ArendaDesktop.Windows
{
    public partial class AddPropertyWindow : Window
    {
        private List<string> _selectedImageNames = new List<string>();
        private List<string> _availableImages = new List<string>();

        public AddPropertyWindow()
        {
            InitializeComponent();
            LoadAvailableImages();
        }

        private void LoadAvailableImages()
        {
            try
            {
                // Ищем папку Images
                string imagesPath = FindImagesFolder();

                if (string.IsNullOrEmpty(imagesPath) || !Directory.Exists(imagesPath))
                {
                    System.Diagnostics.Debug.WriteLine("Папка Images не найдена");
                    return;
                }

                var imageFiles = Directory.GetFiles(imagesPath, "*.jpg")
                    .Concat(Directory.GetFiles(imagesPath, "*.png"))
                    .Concat(Directory.GetFiles(imagesPath, "*.jpeg"))
                    .Concat(Directory.GetFiles(imagesPath, "*.bmp"))
                    .ToList();

                _availableImages.Clear();
                ImageSelectorBox.Items.Clear();

                // Добавляем заглушку
                ImageSelectorBox.Items.Add(new ComboBoxItem { Content = "-- Выберите фото --", Tag = null, IsSelected = true });

                foreach (var file in imageFiles)
                {
                    var fileName = Path.GetFileName(file);
                    _availableImages.Add(fileName);

                    var comboBoxItem = new ComboBoxItem
                    {
                        Content = fileName,
                        Tag = file
                    };
                    ImageSelectorBox.Items.Add(comboBoxItem);
                }
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"Error loading images: {ex.Message}");
            }
        }

        private string FindImagesFolder()
        {
            // Проверяем несколько возможных путей
            var pathsToCheck = new[]
            {
                System.IO.Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "Images"),
                System.IO.Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "..", "..", "..", "Images"),
                System.IO.Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "..", "..", "..", "bin", "Debug", "Images"),
                System.IO.Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "..", "..", "..", "bin", "Release", "Images"),
                @"C:\Users\Adel\Desktop\arenda\desktop\ArendaDesktop\Images"
            };

            foreach (var path in pathsToCheck)
            {
                var fullPath = System.IO.Path.GetFullPath(path);
                if (Directory.Exists(fullPath))
                {
                    return fullPath;
                }
            }

            return null;
        }

        private void ImageSelectorBox_SelectionChanged(object sender, SelectionChangedEventArgs e)
        {
            if (ImageSelectorBox.SelectedItem is ComboBoxItem selectedItem && selectedItem.Tag is string filePath)
            {
                var fileName = selectedItem.Content.ToString();
                if (!_selectedImageNames.Contains(fileName))
                {
                    _selectedImageNames.Add(fileName);
                    UpdatePhotosDisplay();
                }

                // Сбрасываем выбор на заглушку
                ImageSelectorBox.SelectedIndex = 0;
            }
        }

        private void UpdatePhotosDisplay()
        {
            PhotosPanel.Children.Clear();

            if (_selectedImageNames.Count == 0)
            {
                PhotoCountText.Text = "Фото не выбрано";
                return;
            }

            PhotoCountText.Text = $"Выбрано фото: {_selectedImageNames.Count}";

            int index = 0;
            foreach (var imageName in _selectedImageNames)
            {
                var thumbnail = CreatePhotoThumbnail(imageName, index);
                PhotosPanel.Children.Add(thumbnail);
                index++;
            }
        }

        private Border CreatePhotoThumbnail(string imageName, int index)
        {
            var thumbnail = new Border
            {
                Style = (Style)FindResource("PhotoThumbnail"),
                Width = 60,
                Height = 60,
                Margin = new Thickness(0, 0, 8, 8),
                Tag = index
            };

            var grid = new Grid();

            try
            {
                var imagePath = FindImagePath(imageName);

                if (!string.IsNullOrEmpty(imagePath) && File.Exists(imagePath))
                {
                    var bitmap = new BitmapImage();
                    bitmap.BeginInit();
                    bitmap.UriSource = new Uri(imagePath, UriKind.Absolute);
                    bitmap.DecodePixelWidth = 100;
                    bitmap.CacheOption = BitmapCacheOption.OnLoad;
                    bitmap.EndInit();

                    var image = new Image
                    {
                        Source = bitmap,
                        Stretch = Stretch.UniformToFill
                    };
                    grid.Children.Add(image);
                }
                else
                {
                    grid.Children.Add(new TextBlock
                    {
                        Text = "📷",
                        FontSize = 20,
                        HorizontalAlignment = HorizontalAlignment.Center,
                        VerticalAlignment = VerticalAlignment.Center
                    });
                }
            }
            catch
            {
                grid.Children.Add(new TextBlock
                {
                    Text = "📷",
                    FontSize = 20,
                    HorizontalAlignment = HorizontalAlignment.Center,
                    VerticalAlignment = VerticalAlignment.Center
                });
            }

            // Кнопка удаления
            var deleteButton = new Button
            {
                Content = "×",
                Width = 18,
                Height = 18,
                FontSize = 12,
                FontWeight = FontWeights.Bold,
                Background = new SolidColorBrush(Color.FromRgb(0xEF, 0x44, 0x44)),
                Foreground = Brushes.White,
                BorderThickness = new Thickness(0),
                HorizontalAlignment = HorizontalAlignment.Right,
                VerticalAlignment = VerticalAlignment.Top,
                Margin = new Thickness(0, 2, 2, 0),
                Cursor = Cursors.Hand
            };
            deleteButton.Click += (s, e) => RemovePhoto(index);

            grid.Children.Add(deleteButton);
            thumbnail.Child = grid;

            return thumbnail;
        }

        private string FindImagePath(string imageName)
        {
            var imagesFolder = FindImagesFolder();

            if (!string.IsNullOrEmpty(imagesFolder))
            {
                var fullPath = System.IO.Path.Combine(imagesFolder, imageName);
                if (File.Exists(fullPath))
                {
                    return fullPath;
                }
            }

            return null;
        }

        private void RemovePhoto(int index)
        {
            if (index >= 0 && index < _selectedImageNames.Count)
            {
                _selectedImageNames.RemoveAt(index);
                UpdatePhotosDisplay();
            }
        }

        private void SubmitButton_Click(object sender, RoutedEventArgs e)
        {
            var title = TitleBox.Text.Trim();
            var city = CityBox.Text.Trim();
            var address = AddressBox.Text.Trim();
            var areaStr = AreaBox.Text.Trim();
            var priceStr = PriceBox.Text.Trim();

            if (string.IsNullOrEmpty(title))
            {
                ShowError("Введите название объявления");
                return;
            }
            if (string.IsNullOrEmpty(city))
            {
                ShowError("Введите город");
                return;
            }
            if (string.IsNullOrEmpty(address))
            {
                ShowError("Введите адрес");
                return;
            }
            if (string.IsNullOrEmpty(areaStr))
            {
                ShowError("Введите площадь");
                return;
            }
            if (string.IsNullOrEmpty(priceStr))
            {
                ShowError("Введите цену");
                return;
            }

            if (!double.TryParse(areaStr, NumberStyles.Any, CultureInfo.InvariantCulture, out double area))
            {
                ShowError("Площадь должна быть числом");
                return;
            }

            if (!double.TryParse(priceStr, NumberStyles.Any, CultureInfo.InvariantCulture, out double price))
            {
                ShowError("Цена должна быть числом");
                return;
            }

            var typeItem = PropertyTypeBox.SelectedItem as ComboBoxItem;
            var propertyType = typeItem?.Content?.ToString() ?? "Квартира";

            var data = new PropertyCreate
            {
                Title = title,
                Description = string.IsNullOrEmpty(DescriptionBox.Text.Trim()) ? null : DescriptionBox.Text.Trim(),
                Address = address,
                City = city,
                District = string.IsNullOrEmpty(DistrictBox.Text.Trim()) ? null : DistrictBox.Text.Trim(),
                PropertyType = propertyType,
                Area = area,
                Price = price
            };

            if (int.TryParse(RoomsBox.Text.Trim(), out int rooms))
                data.Rooms = rooms;
            if (int.TryParse(FloorBox.Text.Trim(), out int floor))
                data.Floor = floor;
            if (int.TryParse(TotalFloorsBox.Text.Trim(), out int totalFloors))
                data.TotalFloors = totalFloors;

            try
            {
                SubmitButton.IsEnabled = false;
                SubmitButton.Content = "Публикация...";

                var createdProperty = ApiService.CreateProperty(data);

                // TODO: Здесь можно добавить сохранение выбранных фото

                DialogResult = true;
                Close();
            }
            catch (Exception ex)
            {
                ShowError(ex.Message);
            }
            finally
            {
                SubmitButton.IsEnabled = true;
                SubmitButton.Content = "Опубликовать объявление";
            }
        }

        private void CancelButton_Click(object sender, RoutedEventArgs e)
        {
            DialogResult = false;
            Close();
        }

        private void ShowError(string message)
        {
            ErrorText.Text = message;
            ErrorBorder.Visibility = Visibility.Visible;

            var timer = new System.Windows.Threading.DispatcherTimer();
            timer.Interval = TimeSpan.FromSeconds(5);
            timer.Tick += (s, e) => { ErrorBorder.Visibility = Visibility.Collapsed; timer.Stop(); };
            timer.Start();
        }
    }
}