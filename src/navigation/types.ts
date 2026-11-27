import type { NavigatorScreenParams } from '@react-navigation/native';

/** Bottom tabs. Route names mirror the config `screen` ids so config-driven
 *  navigation (quick actions, hero CTA) can target them directly. */
export type TabParamList = {
  home: undefined;
  bookings: undefined;
  prescriptions: undefined;
  profile: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Booking: {
    doctorId?: string;
    serviceName?: string;
    serviceFeeInr?: number;
  };
  PrescriptionDetail: { prescriptionId: string };
  Admin: undefined;
};

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-interface
    interface RootParamList extends RootStackParamList {}
  }
}
