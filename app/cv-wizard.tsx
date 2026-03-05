import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Alert } from "react-native";
import {
  useGetOnboardingSteps,
  useUpdatePersonalData,
  useAddWorkExperience,
  useAddCertification,
  useMarkAsSeen,
} from "../src/hooks/useUserHooks";
import {
  UserOnboardingStep,
  UserOnboardingStepType,
  UserPersonalDataOnboardingStep,
  UserWorkExperienceOnboardingStep,
  UserCertificationOnboardingStep,
} from "../src/models";
import {
  CvWizardStepLayout,
  CvWizardTextInput,
  CvWizardYesNoToggle,
  CvWizardYesNoValue,
} from "../src/components";

type PersonalUiStep = {
  kind: "personal-form";
  backendStep: UserPersonalDataOnboardingStep;
};

type WorkQuestionUiStep = {
  kind: "work-question";
  backendStep: UserWorkExperienceOnboardingStep;
  addedCount: number;
};

type WorkFormUiStep = {
  kind: "work-form";
  backendStep: UserWorkExperienceOnboardingStep;
  addedCount: number;
};

type CertQuestionUiStep = {
  kind: "cert-question";
  backendStep: UserCertificationOnboardingStep;
};

type CertFormUiStep = {
  kind: "cert-form";
  backendStep: UserCertificationOnboardingStep;
};

type FinishedUiStep = {
  kind: "finished";
  backendStep: null;
};

type WizardUiStep =
  | PersonalUiStep
  | WorkQuestionUiStep
  | WorkFormUiStep
  | CertQuestionUiStep
  | CertFormUiStep
  | FinishedUiStep;

export default function CvWizardScreen() {
  const { data: steps, isLoading, error } = useGetOnboardingSteps();

  const personalMutation = useUpdatePersonalData();
  const addWorkMutation = useAddWorkExperience();
  const addCertMutation = useAddCertification();
  const markAsSeenMutation = useMarkAsSeen();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [personalSubmitted, setPersonalSubmitted] = useState(false);

  const [companyName, setCompanyName] = useState("");
  const [startYear, setStartYear] = useState("");
  const [endYear, setEndYear] = useState("");

  const [certName, setCertName] = useState("");
  const [certYear, setCertYear] = useState("");

  const [workQuestionAnswer, setWorkQuestionAnswer] =
    useState<CvWizardYesNoValue>(null);
  const [certQuestionAnswer, setCertQuestionAnswer] =
    useState<CvWizardYesNoValue>(null);

  const [currentIndex, setCurrentIndex] = useState(0);

  const uiSteps: WizardUiStep[] = useMemo(() => {
    if (!steps) {
      return [];
    }

    const filtered = steps.filter((s) => s.shouldBeShown);
    const result: WizardUiStep[] = [];

    filtered.forEach((step) => {
      switch (step.type) {
        case UserOnboardingStepType.PERSONAL_DATA:
          result.push({
            kind: "personal-form",
            backendStep: step,
          });
          break;
        case UserOnboardingStepType.WORK_EXPERIENCE: {
          if (step.isRequired) {
            result.push({
              kind: "work-form",
              backendStep: step,
              addedCount: 0,
            });
          } else {
            result.push({
              kind: "work-question",
              backendStep: step,
              addedCount: 0,
            });
          }
          break;
        }
        case UserOnboardingStepType.CERTIFICATION: {
          if (step.isRequired) {
            result.push({
              kind: "cert-form",
              backendStep: step,
            });
          } else {
            result.push({
              kind: "cert-question",
              backendStep: step,
            });
          }
          break;
        }
      }
    });

    result.push({ kind: "finished", backendStep: null });
    return result;
  }, [steps]);

  const totalSteps = uiSteps.length || 1;
  const currentStep = uiSteps[currentIndex] ?? { kind: "finished", backendStep: null };

  const goToNext = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, totalSteps - 1));
  };

  const markBackendStepAsSeen = (step: UserOnboardingStep | null) => {
    if (!step) return;
    markAsSeenMutation.mutate([step.type]);
  };

  const handleSubmitPersonal = () => {
    if (!firstName.trim() || !lastName.trim()) {
      return;
    }

    if (personalSubmitted) {
      goToNext();
      return;
    }

    personalMutation.mutate(
      { firstName: firstName.trim(), lastName: lastName.trim() },
      {
        onSuccess: () => {
          markBackendStepAsSeen(
            (currentStep as Extract<WizardUiStep, { kind: "personal-form" }>)
              .backendStep,
          );
          setPersonalSubmitted(true);
          goToNext();
        },
        onError: () => {
          Alert.alert("Error", "Failed to save personal data. Please try again.");
        },
      },
    );
  };

  const handleSubmitWork = () => {
    if (!companyName.trim() || !startYear.trim() || !endYear.trim()) {
      return;
    }

    const start = Number(startYear);
    const end = Number(endYear);
    if (Number.isNaN(start) || Number.isNaN(end)) {
      return;
    }

    const typedStep = currentStep as Extract<WizardUiStep, { kind: "work-form" }>;
    const maxToAdd = typedStep.backendStep.maxToAdd;

    addWorkMutation.mutate(
      {
        companyName: companyName.trim(),
        position: "Position",
        startYear: start,
        endYear: end,
      },
      {
        onSuccess: () => {
          markBackendStepAsSeen(typedStep.backendStep);

          setCompanyName("");
          setStartYear("");
          setEndYear("");
          setWorkQuestionAnswer(null);

          const added = typedStep.addedCount + 1;
          if (maxToAdd && added < maxToAdd) {
            const next: WizardUiStep = {
              kind: "work-question",
              backendStep: typedStep.backendStep,
              addedCount: added,
            };

            const updated = [...uiSteps];
            updated.splice(currentIndex + 1, 0, next);

            setCurrentIndex((prev) => prev + 1);
          } else {
            goToNext();
          }
        },
        onError: () => {
          Alert.alert(
            "Error",
            "Failed to save work experience. Please try again.",
          );
        },
      },
    );
  };

  const handleSubmitCertification = () => {
    if (!certName.trim() || !certYear.trim()) {
      return;
    }

    const year = Number(certYear);
    if (Number.isNaN(year)) {
      return;
    }

    const typedStep = currentStep as Extract<WizardUiStep, { kind: "cert-form" }>;

    addCertMutation.mutate(
      {
        name: certName.trim(),
        year,
      },
      {
        onSuccess: () => {
          markBackendStepAsSeen(typedStep.backendStep);

          setCertName("");
          setCertYear("");
          setCertQuestionAnswer(null);
          goToNext();
        },
        onError: () => {
          Alert.alert(
            "Error",
            "Failed to save certification. Please try again.",
          );
        },
      },
    );
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <Text style={styles.loadingText}>Loading CV wizard...</Text>
      </View>
    );
  }

  if (error || !steps) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>
          Failed to load onboarding steps. Please try again later.
        </Text>
      </View>
    );
  }

  if (!uiSteps.length) {
    return (
      <View style={styles.centered}>
        <Text style={styles.loadingText}>Nothing to update right now.</Text>
      </View>
    );
  }

  if (currentStep.kind === "finished") {
    return (
      <View style={styles.centered}>
        <Text style={styles.title}>You are finished!</Text>
        <Text style={styles.subtitle}>
          Your profile is up to date. You can close this screen.
        </Text>
      </View>
    );
  }

  switch (currentStep.kind) {
    case "personal-form":
      return (
        <CvWizardStepLayout
          title="Your Personal Profile"
          stepIndex={currentIndex}
          totalSteps={totalSteps}
          onPrimaryPress={handleSubmitPersonal}
          isPrimaryDisabled={
            !firstName.trim() ||
            !lastName.trim() ||
            personalMutation.isPending
          }
        >
          <ScrollView keyboardShouldPersistTaps="handled">
            <CvWizardTextInput
              label="First Name"
              value={firstName}
              onChangeText={setFirstName}
              hasError={!firstName.trim()}
            />
            <CvWizardTextInput
              label="Last Name"
              value={lastName}
              onChangeText={setLastName}
              hasError={!lastName.trim()}
            />
          </ScrollView>
        </CvWizardStepLayout>
      );
    case "work-question":
      return (
        <CvWizardStepLayout
          title={
            currentStep.addedCount === 0
              ? "Do you already have work experience?"
              : "Do you have another work experience?"
          }
          stepIndex={currentIndex}
          totalSteps={totalSteps}
          onPrimaryPress={() => {
            if (workQuestionAnswer === "yes") {
              setCurrentIndex((prev) => prev + 1);
            } else if (workQuestionAnswer === "no") {
              markBackendStepAsSeen(currentStep.backendStep);
              goToNext();
            }
          }}
          isPrimaryDisabled={workQuestionAnswer === null}
        >
          <CvWizardYesNoToggle
            label=""
            value={workQuestionAnswer}
            onChange={setWorkQuestionAnswer}
          />
        </CvWizardStepLayout>
      );
    case "work-form":
      return (
        <CvWizardStepLayout
          title="Your Work Experience"
          stepIndex={currentIndex}
          totalSteps={totalSteps}
          onPrimaryPress={handleSubmitWork}
          isPrimaryDisabled={
            !companyName.trim() ||
            !startYear.trim() ||
            !endYear.trim() ||
            addWorkMutation.isPending
          }
        >
          <ScrollView keyboardShouldPersistTaps="handled">
            <CvWizardTextInput
              label="Company Name"
              value={companyName}
              onChangeText={setCompanyName}
              hasError={!companyName.trim()}
            />
            <View style={styles.row}>
              <View style={styles.half}>
                <CvWizardTextInput
                  label="Start Year"
                  value={startYear}
                  onChangeText={setStartYear}
                  keyboardType="numeric"
                  hasError={!startYear.trim()}
                />
              </View>
              <View style={styles.spacer} />
              <View style={styles.half}>
                <CvWizardTextInput
                  label="End Year"
                  value={endYear}
                  onChangeText={setEndYear}
                  keyboardType="numeric"
                  hasError={!endYear.trim()}
                />
              </View>
            </View>
          </ScrollView>
        </CvWizardStepLayout>
      );
    case "cert-question":
      return (
        <CvWizardStepLayout
          title="Do you have a certification?"
          stepIndex={currentIndex}
          totalSteps={totalSteps}
          onPrimaryPress={() => {
            if (certQuestionAnswer === "yes") {
              setCurrentIndex((prev) => prev + 1);
            } else if (certQuestionAnswer === "no") {
              markBackendStepAsSeen(currentStep.backendStep);
              goToNext();
            }
          }}
          isPrimaryDisabled={certQuestionAnswer === null}
        >
          <CvWizardYesNoToggle
            label=""
            value={certQuestionAnswer}
            onChange={setCertQuestionAnswer}
          />
        </CvWizardStepLayout>
      );
    case "cert-form":
      return (
        <CvWizardStepLayout
          title="Your Certification"
          stepIndex={currentIndex}
          totalSteps={totalSteps}
          onPrimaryPress={handleSubmitCertification}
          isPrimaryDisabled={
            !certName.trim() ||
            !certYear.trim() ||
            addCertMutation.isPending
          }
        >
          <ScrollView keyboardShouldPersistTaps="handled">
            <CvWizardTextInput
              label="Name"
              value={certName}
              onChangeText={setCertName}
              hasError={!certName.trim()}
            />
            <CvWizardTextInput
              label="Certification Year"
              value={certYear}
              onChangeText={setCertYear}
              keyboardType="numeric"
              hasError={!certYear.trim()}
            />
          </ScrollView>
        </CvWizardStepLayout>
      );
    default:
      return null;
  }
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#ffffff",
  },
  loadingText: {
    fontSize: 16,
    color: "#4B5563",
    textAlign: "center",
  },
  errorText: {
    fontSize: 16,
    color: "#EF4444",
    textAlign: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    marginTop: 4,
  },
  half: {
    flex: 1,
  },
  spacer: {
    width: 12,
  },
});

