import { Tabs } from 'expo-router';
import React from 'react';

import { AnimatedTabBar } from '@/components/navigation/AnimatedTabBar';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <AnimatedTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}>
      <Tabs.Screen
        name="transaction"
        options={{
          title: 'Transact',
          tabBarIcon: ({ color, focused }) => <IconSymbol size={24} name={focused ? "creditcard.fill" : "creditcard"} color={color} />,
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: 'Analysis',
          tabBarIcon: ({ color, focused }) => <IconSymbol size={24} name={focused ? "chart.bar.fill" : "chart.bar"} color={color} />,
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => <IconSymbol size={24} name={focused ? "house.fill" : "house"} color={color} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Account',
          tabBarIcon: ({ color, focused }) => <IconSymbol size={24} name={focused ? "person.fill" : "person"} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, focused }) => <IconSymbol size={24} name={focused ? "gearshape.fill" : "gearshape"} color={color} />,
        }}
      />
    </Tabs>
  );
}
