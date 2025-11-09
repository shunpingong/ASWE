import { Box, Button, Container, Heading, VStack, Text, Flex } from "@chakra-ui/react"
import { useMutation } from "@tanstack/react-query"
import { type SubmitHandler, useForm } from "react-hook-form"
import { FiLock } from "react-icons/fi"

import { type ApiError, type UpdatePassword, UsersService } from "@/client"
import useCustomToast from "@/hooks/useCustomToast"
import { confirmPasswordRules, handleError, passwordRules } from "@/utils"
import { PasswordInput } from "../ui/password-input"

interface UpdatePasswordForm extends UpdatePassword {
  confirm_password: string
}

const ChangePassword = () => {
  const { showSuccessToast } = useCustomToast()
  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isValid, isSubmitting },
  } = useForm<UpdatePasswordForm>({
    mode: "onBlur",
    criteriaMode: "all",
  })

  const mutation = useMutation({
    mutationFn: (data: UpdatePassword) =>
      UsersService.updatePasswordMe({ requestBody: data }),
    onSuccess: () => {
      showSuccessToast("Password updated successfully.")
      reset()
    },
    onError: (err: ApiError) => {
      handleError(err)
    },
  })

  const onSubmit: SubmitHandler<UpdatePasswordForm> = async (data) => {
    mutation.mutate(data)
  }

  return (
    <Container maxW="full" p={0}>
      <Box bg="bg.subtle" borderRadius="lg" p={6} border="1px solid" borderColor="border">
        <VStack gap={4} align="stretch" mb={6}>
          <Heading size="md">Change Password</Heading>
          <Text color="fg.muted">Update your account password for better security</Text>
        </VStack>
        
        <Box as="form" onSubmit={handleSubmit(onSubmit)}>
          <VStack gap={6} w={{ base: "100%", md: "lg" }} align="stretch">
            <PasswordInput
              type="current_password"
              startElement={<FiLock />}
              {...register("current_password", passwordRules())}
              placeholder="Current Password"
              errors={errors}
              size="lg"
            />
            <PasswordInput
              type="new_password"
              startElement={<FiLock />}
              {...register("new_password", passwordRules())}
              placeholder="New Password"
              errors={errors}
              size="lg"
            />
            <PasswordInput
              type="confirm_password"
              startElement={<FiLock />}
              {...register("confirm_password", confirmPasswordRules(getValues))}
              placeholder="Confirm Password"
              errors={errors}
              size="lg"
            />
            
            <Flex justify="flex-end" pt={4}>
              <Button
                variant="solid"
                colorScheme="blue"
                type="submit"
                loading={isSubmitting}
                disabled={!isValid}
                size="lg"
              >
                Update Password
              </Button>
            </Flex>
          </VStack>
        </Box>
      </Box>
    </Container>
  )
}

export default ChangePassword
