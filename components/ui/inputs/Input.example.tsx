import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { Input } from '../Input';
import { Box } from '../primitives/Box';
import { Text } from '../primitives/Text';

/**
 * Example usage of the enhanced Input component
 * Demonstrates all variants and features
 */
export default function InputExample() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [search, setSearch] = useState('');
  const [amount, setAmount] = useState('');
  const [emailError, setEmailError] = useState('');

  const validateEmail = (value: string) => {
    if (value && !value.includes('@')) {
      setEmailError('Please enter a valid email address');
    } else {
      setEmailError('');
    }
  };

  return (
    <ScrollView style={{ flex: 1 }}>
      <Box p="lg" gap="lg">
        <Text variant="heading" weight="bold">
          Input Component Examples
        </Text>

        {/* Basic Input */}
        <Box>
          <Text variant="subheading" weight="semibold" mb="md">
            Basic Input
          </Text>
          <Input
            label="Email"
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </Box>

        {/* Password Input */}
        <Box>
          <Text variant="subheading" weight="semibold" mb="md">
            Password Input
          </Text>
          <Input
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            isPassword
            helperText="Must be at least 8 characters"
          />
        </Box>

        {/* Input with Prefix Icon */}
        <Box>
          <Text variant="subheading" weight="semibold" mb="md">
            Input with Prefix Icon
          </Text>
          <Input
            label="Search"
            placeholder="Search transactions..."
            value={search}
            onChangeText={setSearch}
            prefixIcon="search-outline"
          />
        </Box>

        {/* Input with Suffix Icon */}
        <Box>
          <Text variant="subheading" weight="semibold" mb="md">
            Input with Suffix Icon
          </Text>
          <Input
            label="Amount"
            placeholder="0.00"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            suffixIcon="calculator-outline"
            onSuffixPress={() => console.log('Calculator pressed')}
          />
        </Box>

        {/* Input with Error */}
        <Box>
          <Text variant="subheading" weight="semibold" mb="md">
            Input with Error
          </Text>
          <Input
            label="Email with Validation"
            placeholder="Enter your email"
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              validateEmail(value);
            }}
            errorMessage={emailError}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </Box>

        {/* Borderless Input */}
        <Box>
          <Text variant="subheading" weight="semibold" mb="md">
            Borderless Input
          </Text>
          <Input
            placeholder="Borderless input"
            borderless
          />
        </Box>

        {/* Input with Helper Text */}
        <Box>
          <Text variant="subheading" weight="semibold" mb="md">
            Input with Helper Text
          </Text>
          <Input
            label="Username"
            placeholder="Choose a username"
            helperText="This will be visible to other users"
          />
        </Box>

        {/* Disabled Input */}
        <Box>
          <Text variant="subheading" weight="semibold" mb="md">
            Disabled Input
          </Text>
          <Input
            label="Disabled"
            placeholder="Cannot edit"
            value="Disabled value"
            editable={false}
          />
        </Box>
      </Box>
    </ScrollView>
  );
}
