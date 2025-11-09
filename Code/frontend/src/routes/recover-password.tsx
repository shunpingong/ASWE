import { Container, Input, Text, Box, Flex } from "@chakra-ui/react"
import { useMutation } from "@tanstack/react-query"
import { createFileRoute, redirect, Link as RouterLink } from "@tanstack/react-router"
import { type SubmitHandler, useForm } from "react-hook-form"
import { FiMail, FiArrowLeft } from "react-icons/fi"

import { type ApiError, LoginService } from "@/client"
import { Button } from "@/components/ui/button"
import { ColorModeButton } from "@/components/ui/color-mode"
import { Field } from "@/components/ui/field"
import { InputGroup } from "@/components/ui/input-group"
import { JobHubLogo } from "@/components/JobHubLogo"
import { Copyright } from "@/components/Common/Copyright"
import { isLoggedIn } from "@/hooks/useAuth"
import useCustomToast from "@/hooks/useCustomToast"
import { emailPattern, handleError } from "@/utils"

interface FormData {
  email: string
}

export const Route = createFileRoute("/recover-password")({
  component: RecoverPassword,
  beforeLoad: async () => {
    if (isLoggedIn()) {
      throw redirect({
        to: "/",
      })
    }
  },
})

function RecoverPassword() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>()
  const { showSuccessToast } = useCustomToast()

  const recoverPassword = async (data: FormData) => {
    await LoginService.recoverPassword({
      email: data.email,
    })
  }

  const mutation = useMutation({
    mutationFn: recoverPassword,
    onSuccess: () => {
      showSuccessToast("Password recovery email sent successfully.")
      reset()
    },
    onError: (err: ApiError) => {
      handleError(err)
    },
  })

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    mutation.mutate(data)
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
            Reset Password
          </Text>
          <Text fontSize="sm" textAlign="center" color="fg.muted" mb={6}>
            Enter your email address and we'll send you a link to reset your password.
          </Text>
          
          <Flex direction="column" gap={4}>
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
                  placeholder="Enter your email address"
                  type="email"
                  size="lg"
                />
              </InputGroup>
            </Field>
            
            <Button variant="solid" type="submit" loading={isSubmitting} size="lg" w="full">
              Send Reset Link
            </Button>
            
            <Flex align="center" justify="center" mt={4}>
              <RouterLink to="/login" className="main-link">
                <Flex align="center" gap={2}>
                  <FiArrowLeft />
                  Back to Sign In
                </Flex>
              </RouterLink>
            </Flex>
          </Flex>
          
          <Copyright />
        </Box>
      </Container>
    </Box>
  )
}
