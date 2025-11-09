import { Box, Flex, Icon, Text } from "@chakra-ui/react"
import { useQueryClient } from "@tanstack/react-query"
import { Link as RouterLink } from "@tanstack/react-router"
import { FiHome, FiSettings, FiUsers, FiList, FiZap, FiFileText } from "react-icons/fi"
import type { IconType } from "react-icons/lib"

import type { UserPublic } from "@/client"

const items = [
  { icon: FiHome, title: "Dashboard", path: "/" },
  { icon: FiList, title: "View Listings", path: "/listings" },
  { icon: FiZap, title: "Job Suitability", path: "/job-suitability" },
  { icon: FiFileText, title: "Resume Builder", path: "/resume-builder" },
  { icon: FiSettings, title: "User Settings", path: "/settings" },
]

interface SidebarItemsProps {
  onClose?: () => void
  collapsed?: boolean
}

interface Item {
  icon: IconType
  title: string
  path: string
}

const SidebarItems = ({ onClose, collapsed = false }: SidebarItemsProps) => {
  const queryClient = useQueryClient()
  const currentUser = queryClient.getQueryData<UserPublic>(["currentUser"])

  const finalItems: Item[] = currentUser?.is_superuser
    ? [...items, { icon: FiUsers, title: "Admin", path: "/admin" }]
    : items

  const listItems = finalItems.map(({ icon, title, path }) => (
    <RouterLink key={title} to={path} onClick={onClose}>
      <Flex
        gap={collapsed ? 0 : 4}
        px={collapsed ? 1 : 4}
        py={collapsed ? 3 : 2}
        _hover={{
          background: "gray.subtle",
        }}
        alignItems="center"
        fontSize="sm"
        justify={collapsed ? "center" : "flex-start"}
        borderRadius="md"
        title={collapsed ? title : undefined}
        position="relative"
        overflow="hidden"
      >
        <Icon as={icon} alignSelf="center" boxSize={collapsed ? "18px" : "16px"} />
        {!collapsed && (
          <Text 
            ml={2}
            whiteSpace="nowrap"
            overflow="hidden"
            textOverflow="ellipsis"
          >
            {title}
          </Text>
        )}
      </Flex>
    </RouterLink>
  ))

  return (
    <>
      {!collapsed && (
        <Text fontSize="xs" px={4} py={2} fontWeight="bold">
          Menu
        </Text>
      )}
      <Box>{listItems}</Box>
    </>
  )
}

export default SidebarItems
