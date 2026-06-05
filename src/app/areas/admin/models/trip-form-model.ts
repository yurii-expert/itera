export interface TripFormModel {
  name: string;
  date: string;
  destination: string;
}

export const defaultTripFormModel: TripFormModel = {
  name: '',
  date: '',
  destination: '',
};
