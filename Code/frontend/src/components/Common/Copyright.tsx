import { Box, Text } from "@chakra-ui/react"

export const Copyright = () => {
  const currentYear = new Date().getFullYear()
  
  return (
    <Box mt={6} pt={4} borderTop="1px solid" borderColor="border">
      <Text fontSize="sm" textAlign="center" color="fg.muted" mb={2}>
        JobHub helps you find job opportunities hassle-free.
      </Text>
      <Text fontSize="xs" textAlign="center" color="fg.muted">
        Copyright © JobHub {currentYear}.
      </Text>
    </Box>
  )
}
