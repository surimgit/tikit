import * as React from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import { Check } from 'lucide-react-native';

interface CheckboxProps {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  style?: any;
}

function Checkbox({
  checked = false,
  onCheckedChange,
  disabled = false,
  style,
  ...props
}: CheckboxProps) {
  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        if (onCheckedChange) {
          onCheckedChange(!checked);
        }
      }}
      style={[styles.checkbox, checked && styles.checked, disabled && styles.disabled, style]}
      {...props}
    >
      {checked && <Check size={12} color="white" strokeWidth={3} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  checkbox: {
    height: 16,
    width: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  checked: {
    backgroundColor: '#007bff',
    borderColor: '#007bff',
  },
  disabled: {
    opacity: 0.5,
  },
});

export { Checkbox };