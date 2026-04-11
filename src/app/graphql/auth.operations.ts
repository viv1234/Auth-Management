import { gql } from '@apollo/client/core';

// Mutation: Register a new user
export const REGISTER_MUTATION = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      id
      name
      email
    }
  }
`;

// Mutation: Login and receive a JWT
export const LOGIN_MUTATION = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      access_token
    }
  }
`;

// Query: Get the currently authenticated user
export const ME_QUERY = gql`
  query Me {
    me {
      id
      name
      email
    }
  }
`;

// Query: Get all users
export const FIND_ALL_USERS_QUERY = gql`
  query FindAllUsers {
    findAllUsers {
      id
      name
      email
    }
  }
`;
