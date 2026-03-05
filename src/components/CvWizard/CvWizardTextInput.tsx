import React from "react";
import { TextInput, Text, View, StyleSheet, TextInputProps } from "react-native";

type CvWizardTextInputProps = TextInputProps & {
	label: string;
	hasError?: boolean;
};

export const CvWizardTextInput: React.FC<CvWizardTextInputProps> = ({
	label,
	hasError,
	style,
	...rest
}) => {
	return (
		<View style={styles.container}>
			<Text style={styles.label}>{label}</Text>
			<TextInput
				style={[
					styles.input,
					hasError ? styles.inputError : undefined,
					style,
				]}
				placeholderTextColor="#9CA3AF"
				{...rest}
			/>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		marginBottom: 16,
	},
	label: {
		fontSize: 14,
		color: "#4B5563",
		marginBottom: 6,
	},
	input: {
		height: 44,
		borderRadius: 8,
		borderWidth: 1,
		borderColor: "#D1D5DB",
		paddingHorizontal: 12,
		fontSize: 16,
		color: "#111827",
		backgroundColor: "#FFFFFF",
	},
	inputError: {
		borderColor: "#EF4444",
	},
});

