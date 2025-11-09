import { 
  Badge, 
  Container, 
  Flex, 
  Heading, 
  Table, 
  Card, 
  Box, 
  Text, 
  HStack, 
  VStack,
  Input,
  Button,
  Icon
} from "@chakra-ui/react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useState } from "react"
import { z } from "zod"
import { 
  FiUsers, 
  FiSearch, 
  FiFilter,
  FiDownload,
  FiRefreshCw
} from "react-icons/fi"

import { type UserPublic, UsersService } from "@/client"
import AddUser from "@/components/Admin/AddUser"
import { UserActionsMenu } from "@/components/Common/UserActionsMenu"
import PendingUsers from "@/components/Pending/PendingUsers"
import {
  PaginationItems,
  PaginationNextTrigger,
  PaginationPrevTrigger,
  PaginationRoot,
} from "@/components/ui/pagination.tsx"

const usersSearchSchema = z.object({
  page: z.number().catch(1),
})

const PER_PAGE = 5

function getUsersQueryOptions({ page }: { page: number }) {
  return {
    queryFn: () =>
      UsersService.readUsers({ skip: (page - 1) * PER_PAGE, limit: PER_PAGE }),
    queryKey: ["users", { page }],
  }
}

export const Route = createFileRoute("/_layout/admin")({
  component: Admin,
  validateSearch: (search) => usersSearchSchema.parse(search),
})

function UsersTable() {
  const queryClient = useQueryClient()
  const currentUser = queryClient.getQueryData<UserPublic>(["currentUser"])
  const navigate = useNavigate({ from: Route.fullPath })
  const { page } = Route.useSearch()

  // State for functionality
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")

  const { data, isLoading, isPlaceholderData, refetch } = useQuery({
    ...getUsersQueryOptions({ page }),
    placeholderData: (prevData) => prevData,
  })

  const setPage = (page: number) =>
    navigate({
      search: (prev: { [key: string]: string }) => ({ ...prev, page }),
    })

  const users = data?.data.slice(0, PER_PAGE) ?? []
  const count = data?.count ?? 0

  // Filter users based on search and filter
  const filteredUsers = users.filter(user => {
    const matchesSearch = !searchTerm || 
      user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesFilter = filterStatus === "all" ||
      (filterStatus === "active" && user.is_active) ||
      (filterStatus === "inactive" && !user.is_active) ||
      (filterStatus === "superuser" && user.is_superuser)
    
    return matchesSearch && matchesFilter
  })

  // Export functionality
  const handleExport = () => {
    const csvContent = [
      ["Full Name", "Email", "Role", "Status"],
      ...users.map(user => [
        user.full_name || "N/A",
        user.email,
        user.is_superuser ? "Superuser" : "User",
        user.is_active ? "Active" : "Inactive"
      ])
    ].map(row => row.join(",")).join("\n")
    
    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "users.csv"
    a.click()
    window.URL.revokeObjectURL(url)
  }

  // Refresh functionality
  const handleRefresh = () => {
    refetch()
  }

  if (isLoading) {
    return <PendingUsers />
  }

  return (
    <>
      <Card.Root shadow="sm" bg="bg.subtle">
        <Card.Header>
          <Flex justify="space-between" align="center">
            <Box>
              <Card.Title fontSize="lg" display="flex" alignItems="center" gap={2}>
                <FiUsers />
                Users List
              </Card.Title>
              <Card.Description>
                Manage system users and their permissions
              </Card.Description>
            </Box>
            <HStack gap={2}>
              <AddUser />
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => setFilterStatus(filterStatus === "all" ? "active" : "all")}
              >
                <FiFilter />
                Filter: {filterStatus === "all" ? "All" : "Active"}
              </Button>
              
              <Button size="sm" variant="outline" onClick={handleExport}>
                <FiDownload />
                Export
              </Button>
              <Button size="sm" variant="outline" onClick={handleRefresh}>
                <FiRefreshCw />
                Refresh
              </Button>
            </HStack>
          </Flex>
        </Card.Header>
      
        <Card.Body>
          {/* Search Bar */}
          <Box mb={4}>
            <HStack>
              <Box position="relative" flex="1">
                <Input 
                  placeholder="Search users by name or email..." 
                  pl={10}
                  bg="bg"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Icon 
                  position="absolute" 
                  left="3" 
                  top="50%" 
                  transform="translateY(-50%)"
                  color="fg.muted"
                >
                  <FiSearch />
                </Icon>
              </Box>
            </HStack>
          </Box>

          <Table.Root size={{ base: "sm", md: "md" }} bg="bg">
            <Table.Header>
              <Table.Row>
                <Table.ColumnHeader w="sm">Full name</Table.ColumnHeader>
                <Table.ColumnHeader w="sm">Email</Table.ColumnHeader>
                <Table.ColumnHeader w="sm">Role</Table.ColumnHeader>
                <Table.ColumnHeader w="sm">Status</Table.ColumnHeader>
                <Table.ColumnHeader w="sm">Actions</Table.ColumnHeader>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {filteredUsers?.map((user) => (
                <Table.Row key={user.user_id} opacity={isPlaceholderData ? 0.5 : 1}>
                  <Table.Cell color={!user.full_name ? "gray" : "inherit"}>
                    <VStack align="start" gap={1}>
                      <Text fontWeight="medium">
                        {user.full_name || "N/A"}
                        {currentUser?.user_id === user.user_id && (
                          <Badge ml="2" colorPalette="blue" size="sm">
                            You
                          </Badge>
                        )}
                      </Text>
                    </VStack>
                  </Table.Cell>
                  <Table.Cell truncate maxW="sm">
                    <Text fontSize="sm" color="fg.muted">
                      {user.email}
                    </Text>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge 
                      colorPalette={user.is_superuser ? "purple" : "gray"}
                      size="sm"
                    >
                      {user.is_superuser ? "Superuser" : "User"}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge 
                      colorPalette={user.is_active ? "green" : "red"}
                      size="sm"
                    >
                      {user.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <UserActionsMenu
                      user={user}
                      disabled={currentUser?.user_id === user.user_id}
                    />
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>
        </Card.Body>
        
        <Card.Footer>
          <Flex justifyContent="space-between" align="center" w="full">
            <Text fontSize="sm" color="fg.muted">
              Showing {filteredUsers.length} of {count} users
            </Text>
            <PaginationRoot
              count={count}
              pageSize={PER_PAGE}
              onPageChange={({ page }) => setPage(page)}
            >
              <Flex>
                <PaginationPrevTrigger />
                <PaginationItems />
                <PaginationNextTrigger />
              </Flex>
            </PaginationRoot>
          </Flex>
        </Card.Footer>
      </Card.Root>
    </>
  )
}

function Admin() {
  const { data } = useQuery({
    ...getUsersQueryOptions({ page: 1 }),
  })

  const totalUsers = data?.count ?? 0
  const activeUsers = data?.data?.filter(user => user.is_active).length ?? 0
  const superUsers = data?.data?.filter(user => user.is_superuser).length ?? 0
  const inactiveUsers = totalUsers - activeUsers

  return (
    <Container maxW="full" p={6}>
      {/* Header */}
      <VStack align="stretch" gap={6}>
        <Box>
          <Heading size="2xl" mb={2} display="flex" alignItems="center" gap={3}>
            <FiUsers />
            Users Management
          </Heading>
          <Text color="fg.muted" fontSize="lg">
            Manage system users, roles, and permissions
          </Text>
        </Box>

        {/* Stats Cards */}
        <HStack gap={4} wrap="wrap">
          <Card.Root bg="bg.subtle" shadow="sm" minW="200px" flex="1">
            <Card.Body>
              <VStack align="start" gap={2}>
                <HStack justify="space-between" w="full">
                  <Text fontSize="sm" color="fg.muted">Total Users</Text>
                  <FiUsers color="blue" />
                </HStack>
                <Text fontSize="2xl" fontWeight="bold" color="blue.500">
                  {totalUsers}
                </Text>
              </VStack>
            </Card.Body>
          </Card.Root>

          <Card.Root bg="bg.subtle" shadow="sm" minW="200px" flex="1">
            <Card.Body>
              <VStack align="start" gap={2}>
                <HStack justify="space-between" w="full">
                  <Text fontSize="sm" color="fg.muted">Active Users</Text>
                  <Box w="3" h="3" bg="green.500" borderRadius="full" />
                </HStack>
                <Text fontSize="2xl" fontWeight="bold" color="green.500">
                  {activeUsers}
                </Text>
              </VStack>
            </Card.Body>
          </Card.Root>

          <Card.Root bg="bg.subtle" shadow="sm" minW="200px" flex="1">
            <Card.Body>
              <VStack align="start" gap={2}>
                <HStack justify="space-between" w="full">
                  <Text fontSize="sm" color="fg.muted">Super Users</Text>
                  <Box w="3" h="3" bg="purple.500" borderRadius="full" />
                </HStack>
                <Text fontSize="2xl" fontWeight="bold" color="purple.500">
                  {superUsers}
                </Text>
              </VStack>
            </Card.Body>
          </Card.Root>

          <Card.Root bg="bg.subtle" shadow="sm" minW="200px" flex="1">
            <Card.Body>
              <VStack align="start" gap={2}>
                <HStack justify="space-between" w="full">
                  <Text fontSize="sm" color="fg.muted">Inactive Users</Text>
                  <Box w="3" h="3" bg="red.500" borderRadius="full" />
                </HStack>
                <Text fontSize="2xl" fontWeight="bold" color="red.500">
                  {inactiveUsers}
                </Text>
              </VStack>
            </Card.Body>
          </Card.Root>
        </HStack>

        {/* Users Table */}
        <UsersTable />
      </VStack>
    </Container>
  )
}
