import Ionicons from '@expo/vector-icons/Ionicons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { COLORS } from '../constants/theme';
import DashboardScreen from '../screens/DashboardScreen';
import DebtListScreen from '../screens/DebtListScreen';
import ScheduleScreen from '../screens/ScheduleScreen';
import { RootTabParamList } from '../types';

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function BottomTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primaryLight,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.bg,
          borderTopColor: COLORS.border,
          borderTopWidth: 0.5,
          height: 64,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
        },
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'pie-chart';

          if (route.name === 'Debts') {
            iconName = 'list';
          }

          if (route.name === 'Schedule') {
            iconName = 'calendar';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Tổng quan' }} />
      <Tab.Screen name="Debts" component={DebtListScreen} options={{ title: 'Khoản nợ' }} />
      <Tab.Screen name="Schedule" component={ScheduleScreen} options={{ title: 'Lịch trả' }} />
    </Tab.Navigator>
  );
}
