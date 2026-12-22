import {useEffect, useState} from 'react'
import {Text, View} from 'react-native'
import {registerRootComponent} from 'expo'

const started = Date.now()

function Probe() {
  const [said, setSaid] = useState('waiting')
  useEffect(() => {
    const ask = () =>
      fetch(process.env.EXPO_PUBLIC_PROBE + '/from-app')
        .then(res => res.text())
        .then(() => setSaid(Date.now() - started > 40000 ? 'still reached' : 'reached'), err => setSaid('failed: ' + err.message))
    ask()
    const timer = setInterval(ask, 1000)
    return () => clearInterval(timer)
  }, [])
  return (
    <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
      <Text>{said}</Text>
    </View>
  )
}

registerRootComponent(Probe)
