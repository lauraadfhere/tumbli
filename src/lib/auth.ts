'use client';

import {useEffect, useState} from 'react';
import Parse from './parse';

export type AccountType = 'candidate' | 'employer';

export async function signUp(input: {
  fullName: string;
  email: string;
  password: string;
  accountType: AccountType;
  locale: string;
}) {
  const user = new Parse.User();
  user.set('username', input.email);
  user.set('email', input.email);
  user.set('password', input.password);
  user.set('fullName', input.fullName);
  user.set('accountType', input.accountType);
  user.set('locale', input.locale);
  user.set('plan', 'free');
  user.set('planStatus', 'active');
  return user.signUp();
}

export async function logIn(email: string, password: string) {
  return Parse.User.logIn(email, password);
}

export async function logOut() {
  return Parse.User.logOut();
}

export function useCurrentUser() {
  const [user, setUser] = useState<Parse.User | null | undefined>(undefined);
  useEffect(() => {
    const id = setTimeout(() => setUser(Parse.User.current()), 0);
    return () => clearTimeout(id);
  }, []);
  return user;
}
