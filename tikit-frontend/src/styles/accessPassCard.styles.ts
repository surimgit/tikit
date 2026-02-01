import { StyleSheet, Dimensions } from 'react-native';

const CARD_WIDTH = Math.min(Dimensions.get('window').width * 0.85, 340);
const CARD_HEIGHT = CARD_WIDTH * 1.6;

export const accessPassCardStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  arrowContainer: {
    position: 'absolute',
    top: 20,
    alignItems: 'center',
  },
  guideText: {
    marginTop: 10,
    fontSize: 16,
    color: '#34d399',
  },
  cardWrapper: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shadowLayer1: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 10,
    top: 10,
    left: 10,
  },
  shadowLayer2: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 10,
    top: 5,
    left: 5,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 10,
    overflow: 'hidden',
  },
  backgroundPattern: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  blurCircleTop: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    top: -50,
    left: -50,
  },
  blurCircleBottom: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    bottom: -50,
    right: -50,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  profileCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#34d399',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandContainer: {
    marginLeft: 20,
  },
  brandTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  brandSubtitle: {
    fontSize: 16,
    color: '#d1fae5',
  },
  cardBody: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  passText: {
    fontSize: 18,
    color: '#d1fae5',
  },
  infoContainer: {
    marginTop: 20,
  },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
});