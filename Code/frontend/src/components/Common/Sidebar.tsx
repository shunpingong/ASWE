import { Box, Flex, IconButton, Text, VStack } from "@chakra-ui/react"
import { useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { FaBars, FaUserAstronaut } from "react-icons/fa"
import { FiLogOut, FiChevronLeft, FiChevronRight } from "react-icons/fi"

import type { UserPublic } from "@/client"
import useAuth from "@/hooks/useAuth"
import { ColorModeButton } from "../ui/color-mode"
import {
  DrawerBackdrop,
  DrawerBody,
  DrawerCloseTrigger,
  DrawerContent,
  DrawerRoot,
  DrawerTrigger,
} from "../ui/drawer"
import SidebarItems from "./SidebarItems"

const Sidebar = () => {
  const queryClient = useQueryClient()
  const currentUser = queryClient.getQueryData<UserPublic>(["currentUser"])
  const { logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false) 
  const [showLogout, setShowLogout] = useState(false) 

  return (
    <>
      {/* Mobile */}
      <DrawerRoot
        placement="start"
        open={open}
        onOpenChange={(e) => setOpen(e.open)}
      >
        <DrawerBackdrop />
        <DrawerTrigger asChild>
          <IconButton
            variant="ghost"
            color="inherit"
            display={{ base: "flex", md: "none" }}
            aria-label="Open Menu"
            position="absolute"
            zIndex="100"
            m={4}
          >
            <FaBars />
          </IconButton>
        </DrawerTrigger>
        <DrawerContent maxW="xs">
          <DrawerCloseTrigger />
          <DrawerBody>
            <Flex flexDir="column" h="full">
              {/* User Profile for Mobile - Moved to top */}
              {currentUser && (
                <Box mb={4} pb={4} borderBottom="1px solid" borderColor="border">
                  <Flex
                    align="center"
                    gap={4}
                    px={4}
                    py={3}
                    _hover={{ bg: "gray.subtle" }}
                    borderRadius="md"
                    cursor="pointer"
                    onClick={() => setShowLogout(!showLogout)}
                  >
                    <Box
                      bg="blue.100"
                      color="blue.600"
                      p={2}
                      borderRadius="full"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                    >
                      <FaUserAstronaut size={16} />
                    </Box>
                    <Box flex="1" minW={0}>
                      <Text fontSize="sm" fontWeight="semibold" truncate>
                        {currentUser.full_name || "User"}
                      </Text>
                      <Text fontSize="xs" color="fg.muted" truncate>
                        {currentUser.email}
                      </Text>
                    </Box>
                  </Flex>
                  
                  {/* Logout button for mobile */}
                  {showLogout && (
                    <Box mt={2} px={4}>
                      <Flex
                        as="button"
                        onClick={() => {
                          logout()
                          setShowLogout(false)
                          setOpen(false)
                        }}
                        alignItems="center"
                        gap={4}
                        px={4}
                        py={2}
                        w="full"
                        cursor="pointer"
                        _hover={{ 
                          bg: { _light: "red.100", _dark: "red.800" }, 
                          color: { _light: "red.700", _dark: "red.200" },
                          borderColor: { _light: "red.300", _dark: "red.600" }
                        }}
                        borderRadius="md"
                        bg={{ _light: "red.50", _dark: "red.900" }}
                        color={{ _light: "red.600", _dark: "red.300" }}
                        border="1px solid"
                        borderColor={{ _light: "red.200", _dark: "red.700" }}
                        transition="all 0.2s"
                      >
                        <FiLogOut />
                        <Text>Log Out</Text>
                      </Flex>
                    </Box>
                  )}
                </Box>
              )}

              <Box flex="1">
                <SidebarItems onClose={() => setOpen(false)} />
              </Box>
              
              {/* Theme Toggle for Mobile - Moved to bottom */}
              <Box mt="auto" pt={4} borderTop="1px solid" borderColor="border">
                <Box
                  px={4} 
                  py={2}
                  _hover={{ bg: "gray.subtle" }}
                  borderRadius="md"
                  border="1px solid"
                  borderColor="border"
                >
                  <Flex alignItems="center" gap={4}>
                    <ColorModeButton size="sm" />
                    <Text>Toggle Theme</Text>
                  </Flex>
                </Box>
              </Box>
            </Flex>
          </DrawerBody>
        </DrawerContent>
      </DrawerRoot>

      {/* Desktop */}
      <Box
        display={{ base: "none", md: "flex" }}
        position="sticky"
        bg="bg.subtle"
        top={0}
        w={collapsed ? "12" : "xs"}
        minW={collapsed ? "12" : "xs"}
        maxW={collapsed ? "12" : "xs"}
        h="100vh"
        p={collapsed ? 1 : 4}
        transition="all 0.3s ease"
        borderRight="1px solid"
        borderColor="border"
        flexDirection="column"
        flexShrink={0}
      >
        {/* Collapse Toggle Button */}
        <Flex justify={collapsed ? "center" : "flex-end"} mb={2}>
          <IconButton
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <FiChevronRight /> : <FiChevronLeft />}
          </IconButton>
        </Flex>

        {/* User Profile Section with Theme Toggle */}
        {!collapsed && currentUser && (
          <Box mb={2} pb={3} borderBottom="1px solid" borderColor="border">
            <Flex
              align="center"
              gap={3}
              px={2}
              py={3}
              borderRadius="md"
              _hover={{ bg: "gray.subtle" }}
              cursor="pointer"
              onClick={() => setShowLogout(!showLogout)}
            >
              <Box
                bg="blue.100"
                color="blue.600"
                p={2}
                borderRadius="full"
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                <FaUserAstronaut size={16} />
              </Box>
              <Box flex="1" minW={0}>
                <Text fontSize="sm" fontWeight="semibold" truncate>
                  {currentUser.full_name || "User"}
                </Text>
                <Text fontSize="xs" color="fg.muted" truncate>
                  {currentUser.email}
                </Text>
              </Box>
              {/* Theme Toggle on extreme right */}
              <Box
                onClick={(e) => e.stopPropagation()}
                _hover={{ bg: "gray.100" }}
                borderRadius="md"
                p={1}
              >
                <ColorModeButton size="sm" variant="outline" />
              </Box>
            </Flex>
            
            {/* Logout button - shows when clicked */}
            {showLogout && (
              <Box mt={2}>
                <Flex
                  as="button"
                  onClick={() => {
                    logout()
                    setShowLogout(false)
                  }}
                  alignItems="center"
                  gap={3}
                  px={2}
                  py={2}
                  w="full"
                  cursor="pointer"
                  _hover={{ 
                    bg: { _light: "red.100", _dark: "red.800" }, 
                    color: { _light: "red.700", _dark: "red.200" },
                    borderColor: { _light: "red.300", _dark: "red.600" }
                  }}
                  borderRadius="md"
                  bg={{ _light: "red.50", _dark: "red.900" }}
                  color={{ _light: "red.600", _dark: "red.300" }}
                  border="1px solid"
                  borderColor={{ _light: "red.200", _dark: "red.700" }}
                  transition="all 0.2s"
                >
                  <FiLogOut />
                  <Text fontSize="sm">Log Out</Text>
                </Flex>
              </Box>
            )}
          </Box>
        )}

        {/* Collapsed Profile with Theme Toggle */}
        {collapsed && currentUser && (
          <Box mb={2} pb={2} borderBottom="1px solid" borderColor="border">
            <VStack gap={2}>
              {/* Profile Icon */}
              <Flex
                align="center"
                justify="center"
                px={2}
                py={2}
                borderRadius="md"
                _hover={{ bg: "gray.subtle" }}
                cursor="pointer"
                title={currentUser.full_name || currentUser.email}
                onClick={() => setShowLogout(!showLogout)}
              >
                <Box
                  bg="blue.100"
                  color="blue.600"
                  p={2}
                  borderRadius="full"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <FaUserAstronaut size={16} />
                </Box>
              </Flex>
              
              {/* Theme Toggle */}
              <Box
                px={2} 
                py={2}
                _hover={{ bg: "gray.100" }}
                borderRadius="md"
                border="1px solid"
                borderColor="border"
                bg="bg.muted"
                display="flex"
                justifyContent="center"
                transition="all 0.2s"
                w="full"
              >
                <ColorModeButton size="sm" variant="outline" />
              </Box>
            </VStack>
            
            {/* Logout button for collapsed state */}
            {showLogout && (
              <Box mt={2} px={1}>
                <Flex
                  as="button"
                  onClick={() => {
                    logout()
                    setShowLogout(false)
                  }}
                  alignItems="center"
                  justify="center"
                  px={2}
                  py={2}
                  w="full"
                  cursor="pointer"
                  _hover={{ 
                    bg: { _light: "red.100", _dark: "red.800" },
                    borderColor: { _light: "red.300", _dark: "red.600" }
                  }}
                  borderRadius="md"
                  bg={{ _light: "red.50", _dark: "red.900" }}
                  color={{ _light: "red.600", _dark: "red.300" }}
                  border="1px solid"
                  borderColor={{ _light: "red.200", _dark: "red.700" }}
                  title="Log Out"
                  transition="all 0.2s"
                >
                  <FiLogOut />
                </Flex>
              </Box>
            )}
          </Box>
        )}

        {/* Main content area */}
        <Box 
          flex="1" 
          overflowY="auto" 
          minH="0"
        >
          <SidebarItems collapsed={collapsed} />
        </Box>
      </Box>
    </>
  )
}

export default Sidebar
