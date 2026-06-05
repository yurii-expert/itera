export interface SignInFormModel {
  username: string;
  password: string;
  remember: boolean;
}

export const defaultSignInFormModel: SignInFormModel = {
  username: '',
  password: '',
  remember: false,
};
