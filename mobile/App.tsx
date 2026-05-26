import React, { useState } from "react"
import { ActivityIndicator, Platform, Pressable, StyleSheet, View } from "react-native"
import { StatusBar } from "expo-status-bar"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Feather } from "@expo/vector-icons"
import {
  useFonts,
  Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold,
} from "@expo-google-fonts/inter"
import {
  JetBrainsMono_400Regular, JetBrainsMono_500Medium, JetBrainsMono_600SemiBold,
} from "@expo-google-fonts/jetbrains-mono"

import { colors, fonts, space, alpha } from "@/theme/theme"
import { Txt } from "@/ui"
import { DashboardScreen } from "@/screens/DashboardScreen"
import { BotScreen } from "@/screens/BotScreen"
import { AlertsScreen } from "@/screens/AlertsScreen"
import { ExchangeScreen } from "@/screens/ExchangeScreen"

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
})

type TabKey = "dashboard" | "bot" | "alerts" | "exchange"
const TABS: { key: TabKey; label: string; icon: keyof typeof Feather.glyphMap }[] = [
  { key: "dashboard", label: "Inicio", icon: "home" },
  { key: "bot", label: "Bot", icon: "cpu" },
  { key: "alerts", label: "Oportunidades", icon: "bell" },
  { key: "exchange", label: "Cambio", icon: "repeat" },
]

function AppShell() {
  const [tab, setTab] = useState<TabKey>("dashboard")
  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.screen}>
        {tab === "dashboard" && <DashboardScreen />}
        {tab === "bot" && <BotScreen />}
        {tab === "alerts" && <AlertsScreen />}
        {tab === "exchange" && <ExchangeScreen />}
      </View>

      <View style={styles.tabBar}>
        {TABS.map((t) => {
          const active = tab === t.key
          return (
            <Pressable key={t.key} style={styles.tab} onPress={() => setTab(t.key)}>
              <Feather name={t.icon} size={20} color={active ? colors.teal : colors.textTertiary} />
              <Txt color={active ? colors.teal : colors.textTertiary} style={{ fontSize: 10, marginTop: 3 }}>{t.label}</Txt>
            </Pressable>
          )
        })}
      </View>
    </SafeAreaView>
  )
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold,
    JetBrainsMono_400Regular, JetBrainsMono_500Medium, JetBrainsMono_600SemiBold,
  })

  const content = !fontsLoaded ? (
    <View style={[styles.safe, { alignItems: "center", justifyContent: "center" }]}>
      <ActivityIndicator color={colors.teal} />
    </View>
  ) : (
    <AppShell />
  )

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        {Platform.OS === "web" ? (
          <View style={styles.webBackdrop}>
            <View style={styles.phoneFrame}>{content}</View>
          </View>
        ) : (
          content
        )}
      </SafeAreaProvider>
    </QueryClientProvider>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  screen: { flex: 1 },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.bgSecondary,
    paddingTop: space(2),
    paddingBottom: space(1),
  },
  tab: { flex: 1, alignItems: "center", justifyContent: "center" },
  // Web: marco de teléfono centrado para la review
  webBackdrop: {
    flex: 1,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
  },
  phoneFrame: {
    width: 414,
    maxWidth: "100%",
    height: "100%",
    maxHeight: 896,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
    overflow: "hidden",
  },
})
