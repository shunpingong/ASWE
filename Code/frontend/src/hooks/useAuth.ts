import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { useState } from "react"

import {
  type Body_login_login_access_token as AccessToken,
  type ApiError,
  LoginService,
  type UserPublic,
  type UserRegister,
  UsersService,
} from "@/client"
import { handleError } from "@/utils"

const isLoggedIn = () => {
  return sessionStorage.getItem("access_token") !== null
}

const useAuth = () => {
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: user } = useQuery<UserPublic | null, Error>({
    queryKey: ["currentUser"],
    queryFn: UsersService.readUserMe,
    enabled: isLoggedIn(),
  })

  const signUpMutation = useMutation({
    mutationFn: (data: UserRegister) =>
      UsersService.registerUser({ requestBody: data }),

    onSuccess: async (_, variables) => {
      // Automatically log in the user after successful registration
      try {
        console.log("Signup successful, attempting auto-login...")
        const loginData = {
          username: variables.email,
          password: variables.password,
        }
        const response = await LoginService.loginAccessToken({
          formData: loginData,
        })
        sessionStorage.setItem("access_token", response.access_token)
        
        // Invalidate and refetch user data
        await queryClient.invalidateQueries({ queryKey: ["currentUser"] })
        
        console.log("Auto-login successful, navigating to home...")
        // Navigate to home page after successful auto-login
        navigate({ to: "/" })
      } catch (error) {
        console.log("Auto-login failed, redirecting to login page:", error)
        // If auto-login fails, redirect to login page
        navigate({ to: "/login" })
      }
    },
    onError: (err: ApiError) => {
      console.log("Signup failed:", err)
      handleError(err)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] })
    },
  })

  const login = async (data: AccessToken) => {
    const response = await LoginService.loginAccessToken({
      formData: data,
    })
    sessionStorage.setItem("access_token", response.access_token)
  }

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: () => {
      navigate({ to: "/" })
    },
    onError: (err: ApiError) => {
      handleError(err)
    },
  })

  const logout = () => {
    sessionStorage.removeItem("access_token")
    queryClient.clear()
    navigate({ to: "/login" })
  }

  return {
    signUpMutation,
    loginMutation,
    logout,
    user,
    error,
    resetError: () => setError(null),
  }
}

export { isLoggedIn }
export default useAuth
