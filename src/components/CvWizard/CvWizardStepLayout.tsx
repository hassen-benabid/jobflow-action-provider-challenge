import React, { PropsWithChildren } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

type CvWizardStepLayoutProps = PropsWithChildren<{
	title: string;
	stepIndex: number;
	totalSteps: number;
	primaryLabel?: string;
	isPrimaryDisabled?: boolean;
	onPrimaryPress: () => void;
	showSecondaryButton?: boolean;
	secondaryLabel?: string;
	onSecondaryPress?: () => void;
}>;

export const CvWizardStepLayout: React.FC<CvWizardStepLayoutProps> = ({
	title,
	stepIndex,
	totalSteps,
	primaryLabel = "Next",
	isPrimaryDisabled,
	onPrimaryPress,
	showSecondaryButton = false,
	secondaryLabel,
	onSecondaryPress,
	children,
}) => {
	const progress = totalSteps > 0 ? (stepIndex + 1) / totalSteps : 0;

	return (
		<View style={styles.container}>
			<View style={styles.content}>
				<View style={styles.progressContainer}>
					<View style={styles.progressTrack}>
						<View
							style={[
								styles.progressBar,
								{ flex: progress, opacity: progress === 0 ? 0 : 1 },
							]}
						/>
						<View style={{ flex: 1 - progress }} />
					</View>
					<Text style={styles.progressLabel}>
						{stepIndex + 1}/{totalSteps}
					</Text>
				</View>

				<Text style={styles.title}>{title}</Text>

				<View style={styles.childrenContainer}>{children}</View>
			</View>

			<View style={styles.footer}>
				{showSecondaryButton && secondaryLabel && onSecondaryPress ? (
					<TouchableOpacity
						style={[styles.secondaryButton]}
						activeOpacity={0.8}
						onPress={onSecondaryPress}
					>
						<Text style={styles.secondaryButtonText}>{secondaryLabel}</Text>
					</TouchableOpacity>
				) : null}

				<TouchableOpacity
					style={[
						styles.primaryButton,
						isPrimaryDisabled ? styles.primaryButtonDisabled : undefined,
					]}
					activeOpacity={isPrimaryDisabled ? 1 : 0.8}
					onPress={isPrimaryDisabled ? undefined : onPrimaryPress}
				>
					<Text style={styles.primaryButtonText}>{primaryLabel}</Text>
				</TouchableOpacity>
			</View>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#ffffff",
		paddingHorizontal: 24,
		paddingTop: 24,
		paddingBottom: 16,
		justifyContent: "space-between",
	},
	content: {
		flex: 1,
	},
	progressContainer: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 24,
	},
	progressTrack: {
		flex: 1,
		height: 6,
		borderRadius: 3,
		backgroundColor: "#E5E5EA",
		overflow: "hidden",
		marginRight: 8,
	},
	progressBar: {
		backgroundColor: "#007AFF",
		borderRadius: 3,
	},
	progressLabel: {
		fontSize: 12,
		color: "#8E8E93",
	},
	title: {
		fontSize: 24,
		fontWeight: "600",
		color: "#111827",
		marginBottom: 24,
	},
	childrenContainer: {
		flexGrow: 1,
	},
	footer: {
		paddingTop: 16,
	},
	primaryButton: {
		backgroundColor: "#007AFF",
		paddingVertical: 16,
		borderRadius: 999,
		alignItems: "center",
	},
	primaryButtonDisabled: {
		backgroundColor: "#A7C7FF",
	},
	primaryButtonText: {
		color: "#ffffff",
		fontSize: 16,
		fontWeight: "600",
	},
	secondaryButton: {
		paddingVertical: 14,
		borderRadius: 999,
		alignItems: "center",
		borderWidth: 1,
		borderColor: "#E5E5EA",
		marginBottom: 12,
	},
	secondaryButtonText: {
		color: "#111827",
		fontSize: 14,
		fontWeight: "500",
	},
});

