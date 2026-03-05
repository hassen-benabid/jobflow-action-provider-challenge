import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

type YesNoValue = "yes" | "no" | null;

type CvWizardYesNoToggleProps = {
	label: string;
	value: YesNoValue;
	onChange: (value: Exclude<YesNoValue, null>) => void;
};

export const CvWizardYesNoToggle: React.FC<CvWizardYesNoToggleProps> = ({
	label,
	value,
	onChange,
}) => {
	return (
		<View style={styles.container}>
			<Text style={styles.label}>{label}</Text>
			<View style={styles.toggleContainer}>
				<TouchableOpacity
					style={[
						styles.toggleOption,
						value === "yes" && styles.toggleOptionActive,
					]}
					activeOpacity={0.8}
					onPress={() => onChange("yes")}
				>
					<Text
						style={[
							styles.toggleText,
							value === "yes" && styles.toggleTextActive,
						]}
					>
						Yes
					</Text>
				</TouchableOpacity>
				<TouchableOpacity
					style={[
						styles.toggleOption,
						value === "no" && styles.toggleOptionActive,
					]}
					activeOpacity={0.8}
					onPress={() => onChange("no")}
				>
					<Text
						style={[
							styles.toggleText,
							value === "no" && styles.toggleTextActive,
						]}
					>
						No
					</Text>
				</TouchableOpacity>
			</View>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		marginBottom: 24,
	},
	label: {
		fontSize: 18,
		fontWeight: "600",
		color: "#111827",
		marginBottom: 16,
	},
	toggleContainer: {
		flexDirection: "row",
		backgroundColor: "#F2F2F7",
		borderRadius: 999,
		padding: 4,
	},
	toggleOption: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
		paddingVertical: 10,
		borderRadius: 999,
	},
	toggleOptionActive: {
		backgroundColor: "#007AFF",
	},
	toggleText: {
		fontSize: 16,
		color: "#111827",
		fontWeight: "500",
	},
	toggleTextActive: {
		color: "#ffffff",
		fontWeight: "600",
	},
});

export type { YesNoValue as CvWizardYesNoValue };

