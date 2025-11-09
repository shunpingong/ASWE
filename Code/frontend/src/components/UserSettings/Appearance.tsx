import { Container, Heading, Stack, Box, Text, VStack } from "@chakra-ui/react"
import { useTheme } from "next-themes"
import { FiSun, FiMoon, FiMonitor } from "react-icons/fi"

import { Radio, RadioGroup } from "@/components/ui/radio"

const Appearance = () => {
  const { theme, setTheme } = useTheme()

  return (
    <Container maxW="full" p={0}>
      <Box bg="bg.subtle" borderRadius="lg" p={6} border="1px solid" borderColor="border">
        <VStack gap={4} align="stretch" mb={6}>
          <Heading size="md">Appearance</Heading>
          <Text color="fg.muted">Choose how the interface looks to you</Text>
        </VStack>

        <RadioGroup
          onValueChange={(e) => setTheme(e.value)}
          value={theme}
          colorPalette="blue"
        >
          <Stack gap={4}>
            <Box p={4} borderRadius="md" border="1px solid" borderColor="border" _hover={{ bg: "bg.muted" }}>
              <Radio value="system" display="flex" alignItems="center" gap={3}>
                <FiMonitor />
                <VStack align="start" gap={1}>
                  <Text fontWeight="medium">System</Text>
                  <Text fontSize="sm" color="fg.muted">Use your device's theme setting</Text>
                </VStack>
              </Radio>
            </Box>
            
            <Box p={4} borderRadius="md" border="1px solid" borderColor="border" _hover={{ bg: "bg.muted" }}>
              <Radio value="light" display="flex" alignItems="center" gap={3}>
                <FiSun />
                <VStack align="start" gap={1}>
                  <Text fontWeight="medium">Light Mode</Text>
                  <Text fontSize="sm" color="fg.muted">Clean and bright interface</Text>
                </VStack>
              </Radio>
            </Box>
            
            <Box p={4} borderRadius="md" border="1px solid" borderColor="border" _hover={{ bg: "bg.muted" }}>
              <Radio value="dark" display="flex" alignItems="center" gap={3}>
                <FiMoon />
                <VStack align="start" gap={1}>
                  <Text fontWeight="medium">Dark Mode</Text>
                  <Text fontSize="sm" color="fg.muted">Easy on the eyes in low light</Text>
                </VStack>
              </Radio>
            </Box>
          </Stack>
        </RadioGroup>
      </Box>
    </Container>
  )
}

export default Appearance
