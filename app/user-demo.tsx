import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  Alert,
} from "react-native";
import {
  useGetUser,
  useUpdatePersonalData,
  useAddWorkExperience,
  useUpdateWorkExperience,
  useAddCertification,
  useUpdateCertification,
  useGetOnboardingSteps,
  useMarkAsSeen,
} from "../src/hooks/useUserHooks";
import { UserOnboardingStepType } from "../src/models";

export default function UserDemoPage() {
  const { data: user, isLoading, error } = useGetUser();
  const { data: onboardingSteps, isLoading: isLoadingSteps } =
    useGetOnboardingSteps();

  if (isLoading || isLoadingSteps) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading user data...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Error loading user data</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>User Data Management Demo</Text>
      <Text style={styles.subtitle}>
        Test React Query hooks for user data management
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 24,
    textAlign: "center",
    lineHeight: 22,
  },
  loadingText: {
    fontSize: 18,
    textAlign: "center",
    color: "#666",
    marginTop: 50,
  },
  errorText: {
    fontSize: 18,
    textAlign: "center",
    color: "#ff4444",
    marginTop: 50,
  },
});
