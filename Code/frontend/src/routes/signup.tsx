import { Container, Flex, Input, Text, Box } from "@chakra-ui/react"
import {
  Link as RouterLink,
  createFileRoute,
  redirect,
} from "@tanstack/react-router"
import { type SubmitHandler, useForm } from "react-hook-form"
import { FiLock, FiUser, FiMail } from "react-icons/fi"

import type { UserRegister } from "@/client"
import { Button } from "@/components/ui/button"
import { ColorModeButton } from "@/components/ui/color-mode"
import { Field } from "@/components/ui/field"
import { InputGroup } from "@/components/ui/input-group"
import { PasswordInput } from "@/components/ui/password-input"
import { JobHubLogo } from "@/components/JobHubLogo"
import { Copyright } from "@/components/Common/Copyright"
import useAuth, { isLoggedIn } from "@/hooks/useAuth"
import { confirmPasswordRules, emailPattern, passwordRules } from "@/utils"

export const Route = createFileRoute("/signup")({
  component: SignUp,
  beforeLoad: async () => {
    if (isLoggedIn()) {
      throw redirect({
        to: "/",
      })
    }
  },
})

interface UserRegisterForm extends UserRegister {
  confirm_password: string
}

function SignUp() {
  const { signUpMutation } = useAuth()
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<UserRegisterForm>({
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      email: "",
      full_name: "",
      password: "",
      confirm_password: "",
    },
  })

  const onSubmit: SubmitHandler<UserRegisterForm> = (data) => {
    signUpMutation.mutate(data)
  }

  return (
    <Box minH="100vh" bg="bg" position="relative">
      {/* Theme Toggle Button */}
      <Box position="absolute" top={4} right={4} zIndex={10}>
        <ColorModeButton />
      </Box>

      <Flex flexDir={{ base: "column", md: "row" }} justify="center" h="100vh">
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
              Create account
            </Text>
            <Text fontSize="sm" textAlign="center" mb={6} color="fg.muted">
              Join us and start your journey today
            </Text>

            <Flex direction="column" gap={4}>
              <Field
                label="Full Name"
                invalid={!!errors.full_name}
                errorText={errors.full_name?.message}
              >
                <InputGroup w="100%" startElement={<FiUser />}>
                  <Input
                    id="full_name"
                    minLength={3}
                    {...register("full_name", {
                      required: "Full Name is required",
                    })}
                    placeholder="Enter your full name"
                    type="text"
                    size="lg"
                  />
                </InputGroup>
              </Field>

              <Field 
                label="Email Address"
                invalid={!!errors.email} 
                errorText={errors.email?.message}
              >
                <InputGroup w="100%" startElement={<FiMail />}>
                  <Input
                    id="email"
                    {...register("email", {
                      required: "Email is required",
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
                  placeholder="Create a password"
                  errors={errors}
                  size="lg"
                />
              </Field>
              
              <Field label="Confirm Password">
                <PasswordInput
                  type="confirm_password"
                  startElement={<FiLock />}
                  {...register("confirm_password", confirmPasswordRules(getValues))}
                  placeholder="Confirm your password"
                  errors={errors}
                  size="lg"
                />
              </Field>
              
              <Button variant="solid" type="submit" loading={isSubmitting} size="lg" w="full" mt={2}>
                Create Account
              </Button>
              
              <Text textAlign="center" mt={4}>
                Already have an account?{" "}
                <RouterLink to="/login" className="main-link">
                  Sign In
                </RouterLink>
              </Text>
            </Flex>
            
            <Copyright />
          </Box>
        </Container>
      </Flex>
    </Box>
  )
}

export default SignUp
