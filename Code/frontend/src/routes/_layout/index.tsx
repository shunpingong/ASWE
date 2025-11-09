import { 
  Box, 
  Container, 
  Text, 
  Grid, 
  Card, 
  Flex,
  Button,
  Badge,
  Separator,
  DialogBody,
  DialogCloseTrigger,
  DialogContent,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogTrigger
} from "@chakra-ui/react"
import { createFileRoute, Link } from "@tanstack/react-router"
import { 
  FiBriefcase, 
  FiBookmark, 
  FiUser, 
  FiClock,
  FiMapPin,
  FiDollarSign,
  FiPlus,
  FiArrowRight,
} from "react-icons/fi"

import useAuth from "@/hooks/useAuth"
import { useNotifications } from "@/hooks/useNotifications"
import { formatTimeAgo } from "@/utils"

export const Route = createFileRoute("/_layout/")({
  component: Dashboard,
})

function Dashboard() {
  const { user: currentUser } = useAuth()
  const { notifications, appliedJobsCount, savedJobsCount, loading } = useNotifications()

  const stats = [
    { 
      title: "Job Applications", 
      value: appliedJobsCount.toString(), 
      icon: FiBriefcase, 
      color: "blue",
      change: `${appliedJobsCount} applied`
    },
    { 
      title: "Saved Jobs", 
      value: savedJobsCount.toString(), 
      icon: FiBookmark, 
      color: "green",
      change: `${savedJobsCount} saved`
    }
  ]

  const recentJobs = notifications || []

  return (
    <Container maxW="full" p={4} h="full" overflow="hidden">
      {/* Welcome Section */}
      <Box mb={4}>
        <Text fontSize="2xl" fontWeight="bold" color="fg" mb={1}>
          Welcome back, {currentUser?.full_name || currentUser?.email?.split('@')[0]} 👋
        </Text>
        <Text fontSize="md" color="fg.muted">
          Here's what's happening with your job search today
        </Text>
      </Box>

      {/* Stats Grid */}
      <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }} gap={4} mb={6}>
        {stats.map((stat, index) => (
          <Link 
            key={index} 
            to="/listings" 
            search={stat.title === "Job Applications" ? { view: "applied" } : stat.title === "Saved Jobs" ? { view: "saved" } : undefined}
            style={{ textDecoration: 'none' }}
          >
            <Card.Root bg="bg.subtle" shadow="sm" _hover={{ bg: "bg.muted", transform: "translateY(-2px)" }} transition="all 0.2s" cursor="pointer">
              <Card.Body>
                <Flex justify="space-between" align="start" mb={3}>
                  <Box>
                    <Text fontSize="sm" color="fg.muted" mb={1}>
                      {stat.title}
                    </Text>
                    <Text fontSize="2xl" fontWeight="bold" color="fg">
                      {stat.value}
                    </Text>
                  </Box>
                  <Box 
                    bg={`${stat.color}.100`} 
                    color={`${stat.color}.600`}
                    p={2} 
                    borderRadius="lg"
                  >
                    <stat.icon size={20} />
                  </Box>
                </Flex>
                <Text fontSize="xs" color="fg.muted">
                  {stat.change}
                </Text>
              </Card.Body>
            </Card.Root>
          </Link>
        ))}
      </Grid>

      <Grid templateColumns={{ base: "1fr", lg: "2fr 1fr" }} gap={4}>
        {/* Recent Job Activities */}
        <Card.Root bg="bg.subtle" shadow="sm">
          <Card.Header>
            <Flex justify="space-between" align="center">
              <Box>
                <Card.Title fontSize="lg">Recent Job Activities</Card.Title>
                <Card.Description>Your latest job applications and saves</Card.Description>
              </Box>
              <DialogRoot 
                placement="center" 
                size="xl"
                closeOnInteractOutside={true}
                closeOnEscape={true}
              >
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline">
                    <FiPlus />
                    View All
                  </Button>
                </DialogTrigger>
                <DialogContent 
                  maxW="4xl" 
                  maxH="80vh" 
                  position="fixed"
                  top="50%"
                  left="50%"
                  transform="translate(-50%, -50%)"
                  zIndex="modal"
                  bg="bg"
                  borderRadius="lg"
                  boxShadow="xl"
                >
                  <DialogHeader pb={4} position="relative">
                    <DialogTitle fontSize="xl" fontWeight="semibold">All Job Activities</DialogTitle>
                    <DialogCloseTrigger 
                      position="absolute"
                      top={2}
                      right={2}
                      p={2}
                      borderRadius="md"
                      _hover={{ bg: "gray.100" }}
                      aria-label="Close modal"
                    />
                  </DialogHeader>
                  <DialogBody 
                    overflowY="auto" 
                    maxH="40vh" 
                    px={6}
                    css={{
                      '&::-webkit-scrollbar': {
                        width: '8px',
                      },
                      '&::-webkit-scrollbar-track': {
                        background: 'var(--chakra-colors-gray-100)',
                        borderRadius: '4px',
                      },
                      '&::-webkit-scrollbar-thumb': {
                        background: 'var(--chakra-colors-gray-400)',
                        borderRadius: '4px',
                      },
                      '&::-webkit-scrollbar-thumb:hover': {
                        background: 'var(--chakra-colors-gray-500)',
                      },
                    }}
                  >
                    {loading ? (
                      <Text textAlign="center" color="fg.muted" py={4}>
                        Loading notifications...
                      </Text>
                    ) : recentJobs.length === 0 ? (
                      <Text textAlign="center" color="fg.muted" py={4}>
                        No job activities yet. Start by saving or applying to jobs!
                      </Text>
                    ) : (
                      <Flex direction="column" gap={4}>
                        {recentJobs.map((job, index, arr) => (
                        <Box key={index}>
                          <Flex justify="space-between" align="start" mb={2}>
                            <Box flex={1}>
                              <Text fontWeight="semibold" color="fg" mb={1}>
                                {job.title}
                              </Text>
                              <Text fontSize="sm" color="fg.muted" mb={2}>
                                {job.company}
                              </Text>
                              <Flex gap={4} fontSize="sm" color="fg.muted" mb={2}>
                                <Flex align="center" gap={1}>
                                  <FiMapPin size={12} />
                                  {job.location}
                                </Flex>
                                <Flex align="center" gap={1}>
                                  <FiDollarSign size={12} />
                                  {job.salary}
                                </Flex>
                                <Flex align="center" gap={1}>
                                  <FiClock size={12} />
                                  Added {formatTimeAgo(job.last_modified)}
                                </Flex>
                              </Flex>
                            </Box>
                            <Badge 
                              colorPalette={
                                job.status === "Applied" ? "blue" : 
                                job.status === "Saved" ? "green" : "orange"
                              }
                              size="sm"
                            >
                              {job.status}
                            </Badge>
                          </Flex>
                          {index < arr.length - 1 && <Separator />}
                        </Box>
                      ))}
                      </Flex>
                    )}
                  </DialogBody>
                </DialogContent>
              </DialogRoot>
            </Flex>
          </Card.Header>
          <Card.Body>
            {loading ? (
              <Text textAlign="center" color="fg.muted" py={4}>
                Loading notifications...
              </Text>
            ) : recentJobs.length === 0 ? (
              <Text textAlign="center" color="fg.muted" py={4}>
                No job activities yet. Start by saving or applying to jobs!
              </Text>
            ) : (
              <Flex direction="column" gap={4}>
                {recentJobs.slice(0, 3).map((job, index, arr) => (
                <Box key={index}>
                  <Flex justify="space-between" align="start" mb={2}>
                    <Box flex={1}>
                      <Text fontWeight="semibold" color="fg" mb={1}>
                        {job.title}
                      </Text>
                      <Text fontSize="sm" color="fg.muted" mb={2}>
                        {job.company}
                      </Text>
                      <Flex gap={4} fontSize="sm" color="fg.muted" mb={2}>
                        <Flex align="center" gap={1}>
                          <FiMapPin size={12} />
                          {job.location}
                        </Flex>
                        <Flex align="center" gap={1}>
                          <FiDollarSign size={12} />
                          {job.salary}
                        </Flex>
                        <Flex align="center" gap={1}>
                          <FiClock size={12} />
                          Added {formatTimeAgo(job.last_modified)}
                        </Flex>
                      </Flex>
                    </Box>
                    <Badge 
                      colorPalette={
                        job.status === "Applied" ? "blue" : 
                        job.status === "Saved" ? "green" : "orange"
                      }
                      size="sm"
                    >
                      {job.status}
                    </Badge>
                  </Flex>
                  {index < arr.length - 1 && <Separator />}
                </Box>
              ))}
              </Flex>
            )}
          </Card.Body>
          <Card.Footer>
            <Link to="/listings">
              <Button variant="ghost" size="sm" w="full">
                View All Jobs <FiArrowRight />
              </Button>
            </Link>
          </Card.Footer>
        </Card.Root>

        {/* Right Sidebar */}
        <Flex direction="column" gap={4}>
          {/* Quick Actions */}
          <Card.Root bg="bg.subtle" shadow="sm">
            <Card.Header>
              <Card.Title fontSize="lg">Quick Actions</Card.Title>
            </Card.Header>
            <Card.Body>
              <Flex direction="column" gap={3}>
                <Link to="/listings">
                  <Button size="sm" variant="outline" w="full">
                    <FiBriefcase />
                    Browse Jobs
                  </Button>
                </Link>
                <Link to="/listings" search={{ view: "saved" }}>
                  <Button size="sm" variant="outline" w="full">
                    <FiBookmark />
                    Saved Jobs
                  </Button>
                </Link>
                <Link to="/listings" search={{ view: "applied" }}>
                  <Button size="sm" variant="outline" w="full">
                    <FiBriefcase />
                    Applied Jobs
                  </Button>
                </Link>
                <Link to="/settings">
                  <Button size="sm" variant="outline" w="full">
                    <FiUser />
                    Edit Profile
                  </Button>
                </Link>
              </Flex>
            </Card.Body>
          </Card.Root>
        </Flex>
      </Grid>
    </Container>
  )
}
