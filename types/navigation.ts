export type RootStackParamList = {
  index: undefined;
  '(auth)': undefined;
  '(tabs)': undefined;
  modal: undefined;
};

export type AuthStackParamList = {
  login: undefined;
  register: undefined;
  'forgot-password': undefined;
};

export type PatientStackParamList = {
  index: undefined;
  '[id]': { id: string };
  add: undefined;
};

export type AppointmentStackParamList = {
  index: undefined;
  add: { patientId?: string };
};

export type ReminderStackParamList = {
  index: undefined;
  compose: { patientId?: string; appointmentId?: string };
};
