export interface ClientFormModel {
  username: string;
  password: string;
  name: string;
  country: string;
}

export const defaultClientFormModel: ClientFormModel = {
  username: '',
  password: '',
  name: '',
  country: '',
};
