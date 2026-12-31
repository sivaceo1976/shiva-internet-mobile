import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius } from '../constants/theme';
import { ApplicationStatus } from '../types/api';

interface StatusStyle {
  bg: string;
  border: string;
  text: string;
  label: string;
}

function getOrderStatusStyle(status: ApplicationStatus): StatusStyle {
  switch (status) {
    case 'Completed':
      return {
        bg: Colors.successBg,
        border: Colors.successBorder,
        text: Colors.successDark,
        label: 'Completed',
      };
    case 'In Progress':
      return {
        bg: Colors.infoBg,
        border: Colors.infoBorder,
        text: Colors.info,
        label: 'In Progress',
      };
    case 'Rejected':
      return {
        bg: Colors.errorBg,
        border: Colors.errorBorder,
        text: Colors.errorDark,
        label: 'Rejected',
      };
    case 'Error':
      return {
        bg: Colors.errorBg,
        border: Colors.errorBorder,
        text: Colors.errorDark,
        label: 'Action Needed',
      };
    case 'Pending':
    default:
      return {
        bg: Colors.warningBg,
        border: Colors.warningBorder,
        text: Colors.warningDark,
        label: status || 'Pending',
      };
  }
}

export function OrderStatusBadge({ status }: { status: ApplicationStatus }) {
  const s = getOrderStatusStyle(status);
  return (
    <View style={[styles.badge, { backgroundColor: s.bg, borderColor: s.border }]}>
      <Text style={[styles.text, { color: s.text }]}>{s.label}</Text>
    </View>
  );
}

export function PaymentStatusBadge({ status }: { status?: string }) {
  if (!status) return null;
  const isPaid = status.toLowerCase() === 'paid';
  return (
    <View
      style={[
        styles.badge,
        isPaid
          ? { backgroundColor: Colors.successBg, borderColor: Colors.successBorder }
          : { backgroundColor: Colors.warningBg, borderColor: Colors.warningBorder },
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: isPaid ? Colors.successDark : Colors.warningDark },
        ]}
      >
        {status}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
