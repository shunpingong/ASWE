import { Container, Input, Text, Box, Flex } from "@chakra-ui/react"
import {
  Link as RouterLink,
  createFileRoute,
  redirect,
} from "@tanstack/react-router"
import { type SubmitHandler, useForm } from "react-hook-form"
import { FiLock, FiMail } from "react-icons/fi"

import type { Body_login_login_access_token as AccessToken } from "@/client"
import { Button } from "@/components/ui/button"
import { ColorModeButton } from "@/components/ui/color-mode"
import { Field } from "@/components/ui/field"
import { InputGroup } from "@/components/ui/input-group"
import { PasswordInput } from "@/components/ui/password-input"
import { JobHubLogo } from "@/components/JobHubLogo"
import { Copyright } from "@/components/Common/Copyright"
import useAuth, { isLoggedIn } from "@/hooks/useAuth"
import { emailPattern, passwordRules } from "../utils"

export const Route = createFileRoute("/login")({
  component: Login,
  beforeLoad: async () => {
    if (isLoggedIn()) {
      throw redirect({
        to: "/",
      })
    }
  },
})

function Login() {
  const { loginMutation, error, resetError } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AccessToken>({
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      username: "",
      password: "",
    },
  })

  const onSubmit: SubmitHandler<AccessToken> = async (data) => {
    if (isSubmitting) return

    resetError()

    try {
      await loginMutation.mutateAsync(data)
    } catch {
      // error is handled by useAuth hook
    }
  }

  return (
    <Box minH="100vh" bg="bg" position="relative">
      {/* Theme Toggle Button */}
      <Box position="absolute" top={4} right={4} zIndex={10}>
        <ColorModeButton />
      </Box>

      <Container
        as="form"
        onSubmit={handleSubmit(onSubmit)}
        h="100vh"
        maxW="sm"
        alignItems="stretch"
        justifyContent="center"
        gap={4}
        centerContent
      >
        <Box bg="bg.subtle" p={8} borderRadius="xl" border="1px solid" borderColor="border" shadow="lg" w="full">
          <Box display="flex" justifyContent="center" mb={4}>
            <JobHubLogo 
              width={160} 
              height={40} 
            />
          </Box>
          
          <Text fontSize="xl" fontWeight="semibold" textAlign="center" mb={1} color="fg">
            Welcome back
          </Text>
          <Text fontSize="sm" textAlign="center" mb={6} color="fg.muted">
            Sign in to your account to continue
          </Text>

          <Flex direction="column" gap={4}>
            <Field
              label="Email"
              invalid={!!errors.username}
              errorText={errors.username?.message || !!error}
            >
              <InputGroup w="100%" startElement={<FiMail />}>
                <Input
                  id="username"
                  {...register("username", {
                    required: "Username is required",
                    pattern: emailPattern,
                  })}
                  placeholder="Enter your email"
                  type="email"
                  size="lg"
                />
              </InputGroup>
            </Field>
            
            <Field label="Password">
              <PasswordInput
                type="password"
                startElement={<FiLock />}
                {...register("password", passwordRules())}
                placeholder="Enter your password"
                errors={errors}
                size="lg"
              />
            </Field>

            <Flex justify="flex-end" mb={2}>
              <RouterLink to="/recover-password" className="main-link">
                Forgot Password?
              </RouterLink>
            </Flex>
            
            <Button variant="solid" type="submit" loading={isSubmitting} size="lg" w="full">
              Sign In
            </Button>
            
            <Text textAlign="center" mt={4}>
              Don't have an account?{" "}
              <RouterLink to="/signup" className="main-link">
                Sign Up
              </RouterLink>
            </Text>
          </Flex>
          
          <Copyright />
        </Box>
      </Container>
    </Box>
  )
}
