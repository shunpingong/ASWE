import {
  Box,
  Button,
  Container,
  Flex,
  Heading,
  Input,
  Text,
  VStack,
  HStack,
  Separator,
} from "@chakra-ui/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { type SubmitHandler, useForm } from "react-hook-form"
import { FiUser, FiMail, FiEdit3, FiSave, FiX, FiShield } from "react-icons/fi"

import {
  type ApiError,
  type UserPublic,
  type UserUpdateMe,
  UsersService,
} from "@/client"
import useAuth from "@/hooks/useAuth"
import useCustomToast from "@/hooks/useCustomToast"
import { emailPattern, handleError } from "@/utils"
import { Field } from "../ui/field"

const UserInformation = () => {
  const queryClient = useQueryClient()
  const { showSuccessToast } = useCustomToast()
  const [editMode, setEditMode] = useState(false)
  const { user: currentUser } = useAuth()
  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { isSubmitting, errors, isDirty },
  } = useForm<UserPublic>({
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      full_name: currentUser?.full_name,
      email: currentUser?.email,
    },
  })

  const toggleEditMode = () => {
    setEditMode(!editMode)
  }

  const mutation = useMutation({
    mutationFn: (data: UserUpdateMe) =>
      UsersService.updateUserMe({ requestBody: data }),
    onSuccess: () => {
      showSuccessToast("User updated successfully.")
      setEditMode(false)
    },
    onError: (err: ApiError) => {
      handleError(err)
    },
    onSettled: () => {
      queryClient.invalidateQueries()
    },
  })

  const onSubmit: SubmitHandler<UserUpdateMe> = async (data) => {
    mutation.mutate(data)
  }

  const onCancel = () => {
    reset()
    toggleEditMode()
  }

  const getInitials = (name?: string | null, email?: string | null) => {
    if (name) {
      return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2)
    }
    if (email) {
      return email[0].toUpperCase()
    }
    return 'U'
  }

  return (
    <Container maxW="full" p={0}>
      <VStack gap={6} align="stretch">
        {/* Profile Header */}
        <Box bg="bg.subtle" borderRadius="lg" p={6} border="1px solid" borderColor="border">
          <Flex direction={{ base: "column", md: "row" }} gap={6} align="center">
            {/* Avatar Section */}
            <VStack gap={3}>
              <Box
                w="20"
                h="20"
                bg="blue.500"
                color="white"
                borderRadius="full"
                display="flex"
                alignItems="center"
                justifyContent="center"
                fontSize="2xl"
                fontWeight="bold"
              >
                {getInitials(currentUser?.full_name, currentUser?.email)}
              </Box>
              {currentUser?.is_superuser && (
                <Box
                  bg="purple.500"
                  color="white"
                  px={2}
                  py={1}
                  borderRadius="md"
                  fontSize="xs"
                  fontWeight="medium"
                  display="flex"
                  alignItems="center"
                  gap={1}
                >
                  <FiShield size={12} />
                  Admin
                </Box>
              )}
            </VStack>

            {/* Profile Info */}
            <VStack align={{ base: "center", md: "flex-start" }} gap={3} flex="1">
              <Heading size="lg" textAlign={{ base: "center", md: "left" }}>
                {currentUser?.full_name || "Welcome!"}
              </Heading>
              <Text color="fg.muted" fontSize="md">
                {currentUser?.email}
              </Text>
              <Text fontSize="sm" color="fg.muted">
                Member since {new Date().getFullYear()}
              </Text>
            </VStack>

            {/* Action Button */}
            <Box>
              {!editMode && (
                <Button
                  colorScheme="blue"
                  variant="outline"
                  onClick={toggleEditMode}
                  display="flex"
                  alignItems="center"
                  gap={2}
                >
                  <FiEdit3 />
                  Edit Profile
                </Button>
              )}
            </Box>
          </Flex>
        </Box>

        {/* Edit Form */}
        {editMode && (
          <Box bg="bg.subtle" borderRadius="lg" p={6} border="1px solid" borderColor="border">
            <VStack gap={4} align="stretch" mb={6}>
              <Heading size="md">Edit Profile Information</Heading>
              <Text color="fg.muted">Update your personal details below</Text>
            </VStack>
            
            <Box as="form" onSubmit={handleSubmit(onSubmit)}>
              <VStack gap={6} align="stretch">
                <Field 
                  label="Full Name" 
                  helperText="Your display name (max 30 characters)"
                  invalid={!!errors.full_name}
                  errorText={errors.full_name?.message}
                >
                  <HStack>
                    <Box color="fg.muted" pl={3}>
                      <FiUser />
                    </Box>
                    <Input
                      {...register("full_name", { 
                        maxLength: {
                          value: 30,
                          message: "Name must be 30 characters or less"
                        }
                      })}
                      placeholder="Enter your full name"
                      size="lg"
                      borderRadius="md"
                    />
                  </HStack>
                </Field>

                <Field
                  label="Email Address"
                  helperText="Your email address for account access"
                  invalid={!!errors.email}
                  errorText={errors.email?.message}
                >
                  <HStack>
                    <Box color="fg.muted" pl={3}>
                      <FiMail />
                    </Box>
                    <Input
                      {...register("email", {
                        required: "Email is required",
                        pattern: {
                          value: emailPattern.value,
                          message: "Please enter a valid email address"
                        },
                      })}
                      type="email"
                      placeholder="Enter your email address"
                      size="lg"
                      borderRadius="md"
                    />
                  </HStack>
                </Field>

                <Separator />

                <HStack justify="flex-end" gap={3}>
                  <Button
                    variant="outline"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    display="flex"
                    alignItems="center"
                    gap={2}
                  >
                    <FiX />
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    colorScheme="blue"
                    loading={isSubmitting}
                    disabled={!isDirty || !getValues("email")}
                    display="flex"
                    alignItems="center"
                    gap={2}
                  >
                    <FiSave />
                    Save Changes
                  </Button>
                </HStack>
              </VStack>
            </Box>
          </Box>
        )}

        {/* Profile Details - Only show when not editing */}
        {!editMode && (
          <Box bg="bg.subtle" borderRadius="lg" p={6} border="1px solid" borderColor="border">
            <VStack gap={4} align="stretch" mb={4}>
              <Heading size="md">Profile Details</Heading>
            </VStack>
            
            <VStack gap={4} align="stretch">
              <Flex justify="space-between" align="center">
                <VStack align="start" gap={1}>
                  <Text fontSize="sm" fontWeight="medium" color="fg.muted">
                    Full Name
                  </Text>
                  <Text fontSize="md">
                    {currentUser?.full_name || "Not set"}
                  </Text>
                </VStack>
                <Box color="fg.muted">
                  <FiUser />
                </Box>
              </Flex>

              <Separator />

              <Flex justify="space-between" align="center">
                <VStack align="start" gap={1}>
                  <Text fontSize="sm" fontWeight="medium" color="fg.muted">
                    Email Address
                  </Text>
                  <Text fontSize="md">
                    {currentUser?.email}
                  </Text>
                </VStack>
                <Box color="fg.muted">
                  <FiMail />
                </Box>
              </Flex>

              <Separator />

              <Flex justify="space-between" align="center">
                <VStack align="start" gap={1}>
                  <Text fontSize="sm" fontWeight="medium" color="fg.muted">
                    Account Type
                  </Text>
                  <Text fontSize="md">
                    {currentUser?.is_superuser ? "Administrator" : "Standard User"}
                  </Text>
                </VStack>
                <Box color="fg.muted">
                  <FiShield />
                </Box>
              </Flex>
            </VStack>
          </Box>
        )}
      </VStack>
    </Container>
  )
}

export default UserInformation
