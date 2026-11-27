import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { View, Text } from 'react-native';

describe('App Root Setup', () => {
  it('initializes React Test Renderer successfully', async () => {
    let testRenderer: any;
    await ReactTestRenderer.act(async () => {
      testRenderer = ReactTestRenderer.create(
        <View>
          <Text>ReadList</Text>
        </View>
      );
    });
    expect(testRenderer.toJSON()).toBeTruthy();
  });
});
