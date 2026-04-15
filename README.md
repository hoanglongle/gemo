# Gemo - Quản Lý Nợ & Tài Chính Cá Nhân

<div align="center">
  <img src="https://via.placeholder.com/800x200/0f0f1a/00ff9d?text=GEMO" alt="Gemo Banner" width="800"/>
  
  **Ứng dụng quản lý nợ, theo dõi khoản vay & nhắc nợ thông minh**

  ![Expo](https://img.shields.io/badge/Expo-51.0.0-blue.svg)
  ![React Native](https://img.shields.io/badge/React%20Native-0.74.5-green.svg)
  ![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)
  ![License](https://img.shields.io/badge/License-MIT-yellow.svg)
</div>

## 📱 Giới thiệu

**Gemo** là ứng dụng quản lý tài chính cá nhân tập trung vào **quản lý nợ và khoản vay**. Giúp bạn theo dõi các khoản nợ phải thu, phải trả, nhắc nợ tự động trước hạn, và phân tích tình hình tài chính một cách trực quan.

Ứng dụng được phát triển bằng **Expo (SDK 51)** + **React Native** + **TypeScript**, hỗ trợ chạy trên **Android** (Custom Dev Client).

## ✨ Tính năng chính

- ✅ Quản lý danh sách nợ phải thu / phải trả
- ✅ Nhắc nợ thông minh qua thông báo (Notification)
- ✅ Theo dõi lịch sử thanh toán
- ✅ Giao diện tối (Dark Mode) hiện đại
- ✅ Hỗ trợ nhiều loại tiền tệ
- ✅ Phân tích tài chính cơ bản (sắp ra mắt)
- ✅ Export / Import dữ liệu

## 🛠 Công nghệ sử dụng

- **Framework**: Expo SDK 51 (Managed + Custom Dev Client)
- **Ngôn ngữ**: TypeScript
- **Navigation**: React Navigation
- **UI**: React Native + Expo Vector Icons + Linear Gradient
- **Storage**: AsyncStorage
- **Thời gian**: Day.js
- **Notifications**: Expo Notifications
- **ID**: react-native-uuid

## 📸 Hình ảnh ứng dụng

*(Bạn sẽ thêm ảnh screenshot sau khi app có giao diện đẹp)*

## 🚀 Cài đặt và chạy dự án

### Yêu cầu
- Node.js (18+)
- Yarn hoặc npm
- Android Studio (cho Emulator)

### Các bước cài đặt

```bash
# 1. Clone dự án
git clone https://github.com/hoanglongle/gemo.git
cd gemo

# 2. Cài dependencies (khuyến nghị dùng yarn)
yarn install
# hoặc
npm install

# 3. Chạy ứng dụng

# Mở Metro (Terminal 1)
yarn start
# hoặc
npm start

# Chạy trên Android (Terminal 2)
yarn android
# hoặc
npm run android

#Cấu Trúc src:
gemo/
├── src/                 # Source code chính
│   ├── components/
│   ├── screens/
│   ├── navigation/
│   ├── services/
│   ├── utils/
│   └── types/
├── assets/              # Hình ảnh, icon, font
├── android/             # Native Android config
├── dist/                # Build web (ignore)
├── docs/                # Tài liệu
├── App.tsx
├── app.json
├── eas.json
└── README.md

📌 Roadmap (Kế hoạch phát triển)

 Hoàn thiện giao diện chính
 Thêm tính năng thống kê & biểu đồ
 Hỗ trợ iOS
 Đồng bộ dữ liệu qua cloud (Firebase / Supabase)
 Bảo mật sinh trắc học (Face ID / Fingerprint)
 Export báo cáo PDF/Excel

🤝 Đóng góp
Mọi đóng góp dưới dạng Issue hoặc Pull Request đều được chào đón!
📄 License
Dự án này thuộc quyền sở hữu của Gami Studio. Không được sử dụng thương mại khi chưa có sự cho phép.

Made with ❤️ by Le Hoang Long